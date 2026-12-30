import { isDeepStrictEqual } from "node:util";
import type { CollectionAfterChangeHook, CollectionBeforeChangeHook, Payload } from "payload";
import { after } from "next/server";
import { sendBroadcastBatch } from "./broadcast-sender";

const POLICIES: Record<string, string> = {
  privacy: "Privacy Policy",
  terms: "Terms of Use",
};

/** Block ids differ between drafts, so they are ignored when comparing wording. */
const stripBlockIds = (value: unknown): unknown =>
  JSON.parse(
    JSON.stringify(value ?? null, (key, entry: unknown) =>
      key === "id" || key === "blockName" ? undefined : entry,
    ),
  );

/** Notes, before saving, whether this publish changes a published policy. */
export const detectPolicyChange: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const skip = Boolean(data.skipPolicyEmail);
  data.skipPolicyEmail = false; // Applies to one save only.
  const rawSlug = data.slug ?? originalDoc?.slug;
  const slug = typeof rawSlug === "string" ? rawSlug : "";
  if (!originalDoc?.id || !POLICIES[slug] || data._status !== "published" || skip) {
    return data;
  }

  const live = await req.payload.findByID({
    collection: "pages",
    id: originalDoc.id,
    depth: 0,
    draft: false,
    overrideAccess: true,
    req,
  });
  // A first publication is not a change.
  if (live._status !== "published") return data;

  const next = { ...live, ...data };
  if (!isDeepStrictEqual(stripBlockIds([live.title, live.sections]), stripBlockIds([next.title, next.sections]))) {
    req.context.policyChanged = slug;
  }
  return data;
};

function noticeBody(name: string, url: string) {
  const text = (value: string) => ({
    type: "text",
    version: 1,
    text: value,
    format: 0,
    detail: 0,
    mode: "normal",
    style: "",
  });
  const block = { version: 1, direction: "ltr" as const, format: "" as const, indent: 0 };
  return {
    root: {
      type: "root",
      ...block,
      children: [
        {
          type: "paragraph",
          ...block,
          textFormat: 0,
          children: [text(`We have updated our ${name}. Please take a moment to read it.`)],
        },
        {
          type: "paragraph",
          ...block,
          textFormat: 0,
          children: [
            {
              type: "link",
              ...block,
              fields: { linkType: "custom", url, newTab: true },
              children: [text(`Read the ${name}`)],
            },
          ],
        },
      ],
    },
  };
}

export async function finishPolicyBroadcasts(payload: Payload): Promise<void> {
  const { docs } = await payload.find({
    collection: "broadcasts",
    where: { and: [{ emailType: { equals: "policy" } }, { status: { equals: "sending" } }] },
    depth: 0,
    pagination: false,
    overrideAccess: true,
  });

  const stopAt = Date.now() + 45_000;
  for (const doc of docs) {
    let remaining = 1;
    while (remaining > 0 && Date.now() < stopAt) {
      try {
        const senderId = typeof doc.sender === "number" ? doc.sender : 0;
        const result = await sendBroadcastBatch(payload, doc.id, senderId);
        remaining = result.remaining;
      } catch (error) {
        payload.logger.error({ err: error, msg: "Policy notice will be retried" });
        break;
      }
    }
  }
}

export const sendPolicyNotice: CollectionAfterChangeHook = async ({ req, doc }) => {
  const slug = typeof req.context.policyChanged === "string" ? req.context.policyChanged : undefined;
  if (!slug || !POLICIES[slug]) return doc;
  req.context.policyChanged = undefined;

  const name = POLICIES[slug];
  const site = (process.env.NEXT_PUBLIC_SERVER_URL ?? "https://www.terralearn.org").replace(/\/+$/, "");

  const created = await req.payload.create({
    collection: "broadcasts",
    data: {
      emailType: "policy",
      subject: `We've updated our ${name}`,
      previewText: `Our ${name} has changed.`,
      body: noticeBody(name, `${site}/${slug}`),
      status: "sending",
    },
    overrideAccess: true,
    context: { internalBroadcastUpdate: true, skipRevalidate: true },
    req,
  });

  await req.payload.update({
    collection: "broadcasts",
    id: created.id,
    data: { status: "sending" },
    overrideAccess: true,
    context: { internalBroadcastUpdate: true, skipRevalidate: true },
    req,
  });

  const run = () => finishPolicyBroadcasts(req.payload);
  try {
    after(run);
  } catch {
    // Outside a web request: the daily cron job or Send button finishes it.
  }

  return doc;
};

