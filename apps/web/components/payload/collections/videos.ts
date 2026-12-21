import { randomUUID } from "node:crypto";
import {
  APIError,
  type CollectionAfterChangeHook,
  type CollectionBeforeChangeHook,
  type CollectionBeforeValidateHook,
  type CollectionConfig,
  type Endpoint,
  type PayloadRequest,
} from "payload";
import { classesField } from "@/components/payload/collections/categories";
import type { Video } from "@/payload-types";
import { parseYouTubeUrl } from "@/lib/video/youtube-shared";
import { isReservedSlug } from "@/lib/validations/slug";
import { canRequest } from "@/components/payload/access/role-access";
import {
  fetchYouTubeOEmbed,
  fetchYouTubeThumbnail,
  type YouTubeThumbnailFailureReason,
} from "@/components/payload/video/youtube";

function relationshipId(value: unknown): number | null {
  if (typeof value === "number" && Number.isSafeInteger(value)) return value;
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const id = Reflect.get(value, "id");
  return typeof id === "number" && Number.isSafeInteger(id) ? id : null;
}

export function deriveVideoSlug(title: string): string {
  const normalized = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return normalized || "video";
}

export async function generateUniqueVideoSlug(
  title: string,
  req: PayloadRequest,
  excludeId?: number,
): Promise<string> {
  const base = deriveVideoSlug(title);

  for (let suffix = 1; ; suffix += 1) {
    const candidate = suffix === 1 ? base : `${base}-${suffix}`;
    if (isReservedSlug(candidate)) continue;

    const existing = await req.payload.find({
      collection: "videos",
      where: {
        and: [
          { slug: { equals: candidate } },
          ...(excludeId !== undefined ? [{ id: { not_equals: excludeId } }] : []),
        ],
      },
      depth: 0,
      limit: 1,
      overrideAccess: true,
      req,
    });
    if (existing.docs.length === 0) return candidate;
  }
}

export const videoBeforeValidate: CollectionBeforeValidateHook<Video> = async ({
  data,
  operation,
  originalDoc,
  req,
}) => {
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
    data.isShort = parsed.isShort || data.isShort === true;
  }

  const rawSlug = typeof data.slug === "string" ? data.slug.trim() : "";
  const shouldDeriveSlug =
    operation === "create"
      ? !rawSlug
      : (data.slug !== undefined && !rawSlug) || (!rawSlug && !originalDoc?.slug);
  if (shouldDeriveSlug) {
    const titleForSlug =
      typeof data.title === "string" && data.title.trim() ? data.title : originalDoc?.title ?? "";
    data.slug = await generateUniqueVideoSlug(titleForSlug, req, originalDoc?.id);
  }

  data.youtubeUrl = pastedUrl;
  data.providerVideoId = parsed.videoId;
  data.sourceUrl = parsed.canonicalUrl;
  return data;
};

export const videoBeforeChange: CollectionBeforeChangeHook<Video> = async ({ data, originalDoc }) => {
  if (data._status !== "published") return data;

  const videoId = data.providerVideoId ?? originalDoc?.providerVideoId;
  if (!videoId) throw new APIError("A verified YouTube video is required before publishing.", 400);

  const ageMin = data.ageMin ?? originalDoc?.ageMin;
  const ageMax = data.ageMax ?? originalDoc?.ageMax;
  if (ageMin !== null && ageMin !== undefined && ageMax !== null && ageMax !== undefined && ageMax < ageMin) {
    throw new APIError("Maximum age must be greater than or equal to minimum age.", 400);
  }
  return data;
};

export async function shouldAutoFetchThumbnail(args: {
  doc: Video;
  previousDoc?: Video;
  operation: "create" | "update";
  req: PayloadRequest;
}): Promise<boolean> {
  const { doc, previousDoc, operation, req } = args;
  const youtubeIdChanged = operation === "create" || previousDoc?.providerVideoId !== doc.providerVideoId;
  if (!youtubeIdChanged) return false;

  const prevCoverId = relationshipId(previousDoc?.cover);
  const nextCoverId = relationshipId(doc.cover);

  if (operation === "create" && nextCoverId !== null) return false;
  if (operation === "update" && nextCoverId !== null && nextCoverId !== prevCoverId) return false;
  if (nextCoverId === null) return true;

  let filename: string | null | undefined =
    typeof doc.cover === "object" && doc.cover !== null ? doc.cover.filename : undefined;
  if (filename === undefined) {
    const media = await req.payload
      .findByID({
        collection: "media",
        id: nextCoverId,
        depth: 0,
        overrideAccess: true,
        req,
      })
      .catch(() => null);
    filename = media?.filename;
  }

  return typeof filename === "string" && filename.startsWith("youtube-thumbnail-");
}

async function fetchAndAttachThumbnail(
  req: PayloadRequest,
  video: Video,
): Promise<{ updated: Video; failureReason: YouTubeThumbnailFailureReason | null }> {
  const result = await fetchYouTubeThumbnail(video.providerVideoId);
  if (!("buffer" in result)) {
    const updated = await req.payload.update({
      collection: "videos",
      id: video.id,
      data: { cover: null, thumbnailStatus: "missing" },
      context: { skipAudit: true },
      overrideAccess: true,
      req,
    });
    return { updated, failureReason: result.reason };
  }

  const media = await req.payload.create({
    collection: "media",
    data: { altText: video.title },
    file: {
      data: result.buffer,
      mimetype: "image/jpeg",
      name: `youtube-thumbnail-${video.providerVideoId}-${randomUUID()}.jpg`,
      size: result.buffer.byteLength,
    },
    overrideAccess: true,
    req,
  });

  const updated = await req.payload.update({
    collection: "videos",
    id: video.id,
    data: { cover: media.id, thumbnailStatus: "available" },
    context: { skipAudit: true },
    overrideAccess: true,
    req,
  });
  return { updated, failureReason: null };
}

export const videoAfterChange: CollectionAfterChangeHook<Video> = async ({
  doc,
  operation,
  previousDoc,
  req,
}) => {
  if (!(await shouldAutoFetchThumbnail({ doc, previousDoc, operation, req }))) {
    return doc;
  }

  try {
    const { updated, failureReason } = await fetchAndAttachThumbnail(req, doc);
    if (failureReason) {
      req.payload.logger.warn({
        videoId: doc.id,
        providerVideoId: doc.providerVideoId,
        reason: failureReason,
        msg: "fetch_failed: could not fetch YouTube thumbnail.",
      });
    }
    return updated;
  } catch (error) {
    req.payload.logger.warn({
      err: error,
      videoId: doc.id,
      providerVideoId: doc.providerVideoId,
      msg: "storage_failed: could not store the YouTube thumbnail; retry from the video record.",
    });
    const failed = await req.payload
      .update({
        collection: "videos",
        id: doc.id,
        data: { cover: null, thumbnailStatus: "missing" },
        context: { skipAudit: true },
        overrideAccess: true,
        req,
      })
      .catch(() => null);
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

    const video = await req.payload
      .findByID({
        collection: "videos",
        id: Number(rawId),
        depth: 0,
        overrideAccess: true,
        req,
      })
      .catch(() => null);
    if (!video) return Response.json({ error: "Video not found" }, { status: 404 });

    try {
      const { updated, failureReason } = await fetchAndAttachThumbnail(req, video);
      if (failureReason || updated.thumbnailStatus !== "available") {
        req.payload.logger.warn({
          videoId: video.id,
          providerVideoId: video.providerVideoId,
          reason: failureReason ?? "not_found",
          msg: "fetch_failed: could not fetch YouTube thumbnail on retry.",
        });
        return Response.json({ error: "No usable thumbnail is available yet" }, { status: 422 });
      }
      return Response.json({ id: updated.id, thumbnailStatus: updated.thumbnailStatus }, { status: 200 });
    } catch (error) {
      req.payload.logger.warn({
        err: error,
        videoId: video.id,
        providerVideoId: video.providerVideoId,
        msg: "storage_failed: could not save the YouTube thumbnail on retry.",
      });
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
    afterChange: [videoAfterChange],
    beforeChange: [videoBeforeChange],
    beforeValidate: [videoBeforeValidate],
  },
  fields: [
    { name: "title", type: "text", required: true, maxLength: 255, admin: { placeholder: "e.g. The River That Feeds Our Community" } },
    {
      name: "youtubeUrl",
      type: "text",
      required: true,
      admin: {
        description: "Paste a YouTube watch, youtu.be, Shorts, embed, or live link. The title can be filled from YouTube when you save.",
        placeholder: "https://youtu.be/abcdefghijk",
      },
      validate: (value: unknown) =>
        typeof value === "string" && parseYouTubeUrl(value)
          ? true
          : "Enter a valid HTTPS YouTube URL or 11-character video ID.",
    },
    {
      name: "categories",
      label: "Subject",
      type: "relationship",
      relationTo: "categories",
      hasMany: true,
      admin: { description: "The Learning Library subject this video is an episode of." },
    },
    classesField("Which classes this episode is for. Used by the Learning Library's Class filter."),
    { name: "description", type: "textarea", maxLength: 10000, admin: { placeholder: "What will viewers discover in this story?" } },
    {
      name: "cover",
      label: "Thumbnail (optional)",
      type: "upload",
      relationTo: "media",
      admin: { description: "Leave empty to use the YouTube thumbnail, or upload your own." },
    },
    {
      type: "row",
      fields: [
        {
          name: "isShort",
          label: "This is a YouTube Short (vertical video)",
          type: "checkbox",
          defaultValue: false,
        },
        {
          name: "featured",
          type: "checkbox",
          defaultValue: false,
          admin: { description: "Feature this story in the public Explore and homepage fallback sections." },
        },
      ],
    },
    {
      type: "collapsible",
      label: "Additional settings",
      admin: { initCollapsed: true },
      fields: [
        { name: "ageMin", type: "number", min: 0, max: 100 },
        { name: "ageMax", type: "number", min: 0, max: 100 },
        { name: "transcript", type: "textarea", maxLength: 100000, admin: { placeholder: "Paste the video transcript here.", rows: 8 } },
        {
          name: "seo",
          type: "group",
          fields: [
            { name: "title", type: "text", maxLength: 60 },
            { name: "description", type: "textarea", maxLength: 160 },
          ],
        },
      ],
    },
    {
      type: "collapsible",
      label: "Technical details",
      admin: { initCollapsed: true },
      fields: [
        { name: "providerVideoId", type: "text", required: true, unique: true, index: true, admin: { readOnly: true } },
        { name: "sourceUrl", type: "text", required: true, admin: { readOnly: true } },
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
          admin: { readOnly: true },
        },
      ],
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
      validate: validateVideoSlug,
      admin: { position: "sidebar", placeholder: "Generated from the title" },
    },
    { name: "sortOrder", type: "number", required: true, defaultValue: 0, min: 0, admin: { position: "sidebar" } },
  ],
};
