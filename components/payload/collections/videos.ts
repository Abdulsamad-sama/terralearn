import { randomUUID } from "node:crypto";
import { APIError, type CollectionAfterChangeHook, type CollectionBeforeChangeHook, type CollectionBeforeValidateHook, type CollectionConfig, type Endpoint, type PayloadRequest } from "payload";
import type { Video } from "@/payload-types";
import { parseYouTubeUrl } from "@/lib/video/youtube-shared";
import { isReservedSlug } from "@/lib/validations/slug";
import { canRequest } from "@/components/payload/access/role-access";
import { fetchYouTubeOEmbed, fetchYouTubeThumbnail } from "@/components/payload/video/youtube";
import { collectionDeleteRevalidationHook, collectionRevalidationHook } from "@/components/payload/access/collection-policies";

function relationshipId(value: unknown): number | null {
  if (typeof value === "number" && Number.isSafeInteger(value)) return value;
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const id = Reflect.get(value, "id");
  return typeof id === "number" && Number.isSafeInteger(id) ? id : null;
}

export const videoBeforeValidate: CollectionBeforeValidateHook<Video> = async ({ data, operation, originalDoc, req }) => {
  if (!data) throw new APIError("Video details are required.", 400);
  const pastedUrl = typeof data.youtubeUrl === "string" ? data.youtubeUrl.trim() : originalDoc?.youtubeUrl;
  const parsed = pastedUrl ? parseYouTubeUrl(pastedUrl) : null;
  if (!parsed) throw new APIError("Enter a valid HTTPS YouTube watch, share, Shorts, embed, or live URL.", 400);

  const videoIdChanged = operation === "create" || originalDoc?.providerVideoId !== parsed.videoId;
  if (videoIdChanged) {
    const duplicates = await req.payload.find({
      collection: "videos",
      where: {
        and: [
          { providerVideoId: { equals: parsed.videoId } },
          ...(originalDoc ? [{ id: { not_equals: originalDoc.id } }] : []),
        ],
      },
      depth: 0,
      limit: 1,
      overrideAccess: true,
      req,
    });
    if (duplicates.docs.length > 0) throw new APIError("This YouTube video is already in the library.", 409);

    const metadata = await fetchYouTubeOEmbed(parsed);
    if (typeof data.title !== "string" || !data.title.trim()) data.title = metadata.title;
  }

  data.youtubeUrl = pastedUrl;
  data.providerVideoId = parsed.videoId;
  data.isShort = parsed.isShort;
  data.sourceUrl = parsed.canonicalUrl;
  return data;
};

export const videoBeforeChange: CollectionBeforeChangeHook<Video> = async ({ data, originalDoc }) => {
  if (data._status !== "published") return data;

  const videoId = data.providerVideoId ?? originalDoc?.providerVideoId;
  const coverId = relationshipId(data.cover) ?? relationshipId(originalDoc?.cover);
  if (!videoId) throw new APIError("A verified YouTube video is required before publishing.", 400);
  if (coverId === null) throw new APIError("A cover image is required before publishing.", 400);

  const ageMin = data.ageMin ?? originalDoc?.ageMin;
  const ageMax = data.ageMax ?? originalDoc?.ageMax;
  if (ageMin !== null && ageMin !== undefined && ageMax !== null && ageMax !== undefined && ageMax < ageMin) {
    throw new APIError("Maximum age must be greater than or equal to minimum age.", 400);
  }
  return data;
};

async function fetchAndAttachThumbnail(req: PayloadRequest, video: Video): Promise<Video> {
  const buffer = await fetchYouTubeThumbnail(video.providerVideoId);
  if (!buffer) {
    const missing = await req.payload.update({
      collection: "videos",
      id: video.id,
      data: { cover: null, thumbnailStatus: "missing" },
      context: { skipAudit: true },
      overrideAccess: true,
      req,
    });
    return missing;
  }

  const media = await req.payload.create({
    collection: "media",
    data: { altText: video.title },
    file: {
      data: buffer,
      mimetype: "image/jpeg",
      name: `youtube-thumbnail-${video.providerVideoId}-${randomUUID()}.jpg`,
      size: buffer.byteLength,
    },
    overrideAccess: true,
    req,
  });

  return req.payload.update({
    collection: "videos",
    id: video.id,
    data: { cover: media.id, thumbnailStatus: "available" },
    context: { skipAudit: true },
    overrideAccess: true,
    req,
  });
}

export const videoAfterChange: CollectionAfterChangeHook<Video> = async ({ doc, operation, previousDoc, req }) => {
  const youtubeIdChanged = operation === "create" || previousDoc.providerVideoId !== doc.providerVideoId;
  if (!youtubeIdChanged) return doc;

  try {
    return await fetchAndAttachThumbnail(req, doc);
  } catch (error) {
    req.payload.logger.warn({ err: error, msg: "Could not store the YouTube thumbnail; retry from the video record." });
    const failed = await req.payload.update({
      collection: "videos",
      id: doc.id,
      data: { cover: null, thumbnailStatus: "missing" },
      context: { skipAudit: true },
      overrideAccess: true,
      req,
    }).catch(() => null);
    return failed ?? doc;
  }
};

const retryThumbnailEndpoint: Endpoint = {
  path: "/:id/fetch-thumbnail-again",
  method: "post",
  handler: async (req): Promise<Response> => {
    if (!(await canRequest(req, "videos", "update"))) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const rawId = req.routeParams?.id;
    if (typeof rawId !== "string" || !/^\d+$/.test(rawId)) {
      return Response.json({ error: "Invalid video ID" }, { status: 400 });
    }

    const video = await req.payload.findByID({
      collection: "videos",
      id: Number(rawId),
      depth: 0,
      overrideAccess: true,
      req,
    }).catch(() => null);
    if (!video) return Response.json({ error: "Video not found" }, { status: 404 });

    try {
      const updated = await fetchAndAttachThumbnail(req, video);
      if (updated.thumbnailStatus !== "available") {
        return Response.json({ error: "No usable thumbnail is available yet" }, { status: 422 });
      }
      return Response.json({ id: updated.id, thumbnailStatus: updated.thumbnailStatus }, { status: 200 });
    } catch (error) {
      req.payload.logger.warn({ err: error, msg: "Could not retry the YouTube thumbnail fetch." });
      return Response.json({ error: "Could not save the YouTube thumbnail" }, { status: 502 });
    }
  },
};

function validateVideoSlug(value: string | null | undefined): true | string {
  if (typeof value !== "string" || !value.trim()) return "Slug is required.";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) return "Use lowercase letters, numbers, and hyphens only.";
  if (isReservedSlug(value)) return "This slug is reserved for a public route.";
  return true;
}

export const Videos: CollectionConfig = {
  slug: "videos",
  labels: { singular: "Video", plural: "Videos" },
  defaultSort: "-updatedAt",
  admin: {
    group: "Content Manager",
    useAsTitle: "title",
    defaultColumns: ["title", "providerVideoId", "categories", "isShort", "thumbnailStatus", "_status", "updatedAt"],
    listSearchableFields: ["title", "slug", "providerVideoId"],
    components: {
      edit: {
        beforeDocumentControls: [
          "@/components/admin/cms-guide-help-button#CMSGuideHelpButton",
          "@/components/admin/fetch-video-thumbnail-button#FetchVideoThumbnailButton",
        ],
      },
    },
  },
  endpoints: [retryThumbnailEndpoint],
  versions: { drafts: true },
  hooks: {
    afterChange: [videoAfterChange, collectionRevalidationHook("videos")],
    afterDelete: [collectionDeleteRevalidationHook("videos")],
    beforeChange: [videoBeforeChange],
    beforeValidate: [videoBeforeValidate],
  },
  fields: [
    { name: "title", type: "text", required: true, maxLength: 255, admin: { placeholder: "e.g. The River That Feeds Our Community" } },
    { name: "slug", type: "text", required: true, unique: true, index: true, validate: validateVideoSlug, admin: { placeholder: "river-community" } },
    {
      name: "youtubeUrl",
      type: "text",
      required: true,
      admin: { description: "Paste a YouTube watch, youtu.be, Shorts, embed, or live link. The title can be filled from YouTube when you save.", placeholder: "https://youtu.be/abcdefghijk" },
      validate: (value: unknown) => typeof value === "string" && parseYouTubeUrl(value)
        ? true
        : "Enter a valid HTTPS YouTube URL or 11-character video ID.",
    },
    { name: "providerVideoId", type: "text", required: true, unique: true, index: true, admin: { readOnly: true } },
    { name: "isShort", type: "checkbox", defaultValue: false, admin: { readOnly: true, position: "sidebar" } },
    { name: "sourceUrl", type: "text", required: true, admin: { readOnly: true } },
    {
      name: "cover",
      type: "upload",
      relationTo: "media",
      admin: { position: "sidebar", description: "No cover yet? Retry the thumbnail fetch from the authenticated video endpoint." },
    },
    {
      name: "thumbnailStatus",
      type: "select",
      required: true,
      defaultValue: "pending",
      options: [
        { label: "Pending", value: "pending" },
        { label: "Available", value: "available" },
        { label: "No cover yet", value: "missing" },
      ],
      admin: { position: "sidebar", readOnly: true },
    },
    { name: "description", type: "textarea", maxLength: 10000, admin: { placeholder: "What will viewers discover in this story?" } },
    { name: "categories", type: "relationship", relationTo: "categories", hasMany: true, admin: { position: "sidebar" } },
    { name: "featured", type: "checkbox", defaultValue: false, admin: { position: "sidebar", description: "Feature this story in the public Explore and homepage fallback sections." } },
    { name: "sortOrder", type: "number", required: true, defaultValue: 0, min: 0, admin: { position: "sidebar" } },
    { name: "ageMin", type: "number", min: 0, max: 100, admin: { position: "sidebar" } },
    { name: "ageMax", type: "number", min: 0, max: 100, admin: { position: "sidebar" } },
    {
      name: "seo",
      type: "group",
      admin: { position: "sidebar" },
      fields: [
        { name: "title", type: "text", maxLength: 60 },
        { name: "description", type: "textarea", maxLength: 160 },
      ],
    },
    { name: "transcript", type: "textarea", maxLength: 100000, admin: { placeholder: "Paste the video transcript here.", rows: 8 } },
  ],
};
