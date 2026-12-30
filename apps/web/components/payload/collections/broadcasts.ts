import { APIError, type CollectionBeforeChangeHook, type CollectionConfig } from "payload";
import { FixedToolbarFeature, lexicalEditor } from "@payloadcms/richtext-lexical";
import { EMAIL_TYPES, EMAIL_TYPE_LABELS } from "@/lib/email/types";

const LOCKED_STATUSES = new Set(["sent", "sending", "partly_failed"]);

export const enforceBroadcastImmutability: CollectionBeforeChangeHook = ({
  data,
  originalDoc,
  operation,
  context,
}) => {
  if (context.internalBroadcastUpdate === true) return data;

  if (operation === "update" && originalDoc) {
    const currentStatus = typeof originalDoc.status === "string" ? originalDoc.status : "draft";
    if (currentStatus === "sent") {
      throw new APIError("Sent broadcasts cannot be edited or sent again.", 409);
    }
    if (LOCKED_STATUSES.has(currentStatus)) {
      throw new APIError("Broadcasts that are sending or partly sent cannot be edited.", 409);
    }
  }

  // Prevent clients from bypassing the send endpoint by writing status directly.
  if (operation === "create") {
    data.status = "draft";
    data.recipientCount = 0;
    data.sentCount = 0;
    data.failedCount = 0;
    data.skippedCount = 0;
    data.startedAt = null;
    data.completedAt = null;
    data.lastError = null;
  } else if (operation === "update" && originalDoc) {
    data.status = originalDoc.status ?? "draft";
    data.recipientCount = originalDoc.recipientCount ?? 0;
    data.sentCount = originalDoc.sentCount ?? 0;
    data.failedCount = originalDoc.failedCount ?? 0;
    data.skippedCount = originalDoc.skippedCount ?? 0;
    data.sender = originalDoc.sender ?? null;
    data.startedAt = originalDoc.startedAt ?? null;
    data.completedAt = originalDoc.completedAt ?? null;
    data.lastError = originalDoc.lastError ?? null;
  }

  return data;
};

export const Broadcasts: CollectionConfig = {
  slug: "broadcasts",
  labels: { singular: "Broadcast", plural: "Broadcasts" },
  defaultSort: "-createdAt",
  admin: {
    group: "Content Manager",
    useAsTitle: "subject",
    listSearchableFields: ["subject", "previewText"],
    defaultColumns: ["subject", "emailType", "status", "sentCount", "failedCount", "completedAt", "createdAt"],
    description: "Send one-time email broadcasts to opted-in audiences. Draft and send permissions are separate.",
  },
  hooks: {
    beforeChange: [enforceBroadcastImmutability],
    beforeDelete: [
      async ({ id, req }) => {
        const doc = await req.payload.findByID({
          collection: "broadcasts",
          id,
          depth: 0,
          overrideAccess: true,
          req,
        });
        if (doc.status !== "draft") {
          throw new APIError("Sent or active broadcasts are kept as a record and cannot be deleted.", 409);
        }
      },
    ],
  },
  fields: [
    {
      name: "broadcastControls",
      type: "ui",
      admin: {
        components: {
          Field: "@/components/admin/broadcast-controls#BroadcastControls",
        },
      },
    },
    {
      name: "emailType",
      label: "Email type",
      type: "select",
      required: true,
      defaultValue: "newsletter",
      options: [
        ...EMAIL_TYPES.map((value) => ({
          label: EMAIL_TYPE_LABELS[value],
          value,
        })),
        { label: "Policy update (everyone)", value: "policy" },
      ],
    },
    { name: "subject", type: "text", required: true, maxLength: 200 },
    {
      name: "previewText",
      label: "Preview text",
      type: "text",
      maxLength: 200,
      admin: {
        description: "Short line shown next to the subject in most email inboxes.",
      },
    },
    {
      name: "topBanner",
      label: "Top banner image",
      type: "upload",
      relationTo: "media",
      filterOptions: { mimeType: { contains: "image" } },
    },
    {
      name: "topBannerLink",
      label: "Top banner link (optional)",
      type: "text",
      validate: (value: unknown) =>
        !value || /^https?:\/\//i.test(String(value)) || "Start the link with https://",
    },
    {
      name: "body",
      type: "richText",
      required: true,
      editor: lexicalEditor({
        features: ({ defaultFeatures }) => [...defaultFeatures, FixedToolbarFeature()],
      }),
    },
    {
      name: "bottomBanner",
      label: "Bottom banner image",
      type: "upload",
      relationTo: "media",
      filterOptions: { mimeType: { contains: "image" } },
    },
    {
      name: "bottomBannerLink",
      label: "Bottom banner link (optional)",
      type: "text",
      validate: (value: unknown) =>
        !value || /^https?:\/\//i.test(String(value)) || "Start the link with https://",
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "draft",
      options: [
        { label: "Draft", value: "draft" },
        { label: "Sending", value: "sending" },
        { label: "Sent", value: "sent" },
        { label: "Partly failed", value: "partly_failed" },
        { label: "Cancelled", value: "cancelled" },
      ],
      admin: { readOnly: true, position: "sidebar" },
    },
    {
      name: "recipientCount",
      label: "Recipients",
      type: "number",
      defaultValue: 0,
      admin: { readOnly: true, position: "sidebar" },
    },
    {
      name: "sentCount",
      label: "Sent",
      type: "number",
      defaultValue: 0,
      admin: { readOnly: true, position: "sidebar" },
    },
    {
      name: "failedCount",
      label: "Failed",
      type: "number",
      defaultValue: 0,
      admin: { readOnly: true, position: "sidebar" },
    },
    {
      name: "skippedCount",
      label: "Skipped (opted out / suppressed)",
      type: "number",
      defaultValue: 0,
      admin: { readOnly: true, position: "sidebar" },
    },
    {
      name: "sender",
      type: "relationship",
      relationTo: "users",
      admin: { readOnly: true, position: "sidebar" },
    },
    {
      name: "startedAt",
      label: "Started at",
      type: "date",
      admin: { readOnly: true, position: "sidebar" },
    },
    {
      name: "completedAt",
      label: "Completed at",
      type: "date",
      admin: { readOnly: true, position: "sidebar" },
    },
    {
      name: "lastError",
      label: "Last error",
      type: "textarea",
      admin: { readOnly: true, position: "sidebar" },
    },
  ],
};

export const BroadcastDeliveries: CollectionConfig = {
  slug: "broadcast-deliveries",
  labels: { singular: "Broadcast Delivery", plural: "Broadcast Deliveries" },
  defaultSort: "-createdAt",
  admin: {
    group: "Content Manager",
    hidden: true,
    useAsTitle: "email",
    defaultColumns: ["broadcast", "email", "status", "sentAt"],
  },
  access: {
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    {
      name: "broadcast",
      type: "relationship",
      relationTo: "broadcasts",
      required: true,
      index: true,
    },
    {
      name: "email",
      type: "email",
      required: true,
      index: true,
    },
    {
      name: "status",
      type: "select",
      required: true,
      options: [
        { label: "Sent", value: "sent" },
        { label: "Failed", value: "failed" },
        { label: "Skipped", value: "skipped" },
      ],
    },
    { name: "resendId", type: "text" },
    { name: "error", type: "text" },
    { name: "sentAt", type: "date" },
  ],
};

