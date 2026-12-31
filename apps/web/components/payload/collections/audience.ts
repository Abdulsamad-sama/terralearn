import type { CollectionAfterChangeHook, CollectionConfig } from "payload";
import {
  sendNewsletterConfirmation,
  sendWaitlistConfirmation,
  sendInquiryNotification,
} from "@/lib/email";

// ── Email hooks — each wraps send in its own try/catch so email failure never fails the signup ──

const sendNewsletterConfirmationHook: CollectionAfterChangeHook = async ({ doc, operation, context }) => {
  if (operation !== "create" && context.sendResubscribeEmail !== true) return doc;
  try {
    await sendNewsletterConfirmation(doc.email as string);
  } catch (err) {
    console.error("[subscribers] Failed to send newsletter confirmation email:", err);
  }
  return doc;
};

const sendWaitlistConfirmationHook: CollectionAfterChangeHook = async ({ doc, operation, context }) => {
  if (operation !== "create" && context.sendResubscribeEmail !== true) return doc;
  try {
    await sendWaitlistConfirmation(
      doc.email as string,
      (doc.name as string | undefined) ?? "there",
      { source: typeof doc.source === "string" ? doc.source : undefined },
    );
  } catch (err) {
    console.error("[waitlist] Failed to send waitlist confirmation email:", err);
  }
  return doc;
};

const sendInquiryNotificationHook: CollectionAfterChangeHook = async ({ doc, operation }) => {
  if (operation !== "create") return doc;
  try {
    await sendInquiryNotification(
      doc.name as string,
      doc.email as string,
      doc.organization as string,
      doc.message as string,
      typeof doc.category === "string" ? doc.category : undefined,
    );
  } catch (err) {
    console.error("[inquiries] Failed to send inquiry notification email:", err);
  }
  return doc;
};

export const Subscribers: CollectionConfig = {
  slug: "subscribers",
  admin: {
    group: "Content Manager",
    listSearchableFields: ["email", "name"],
    useAsTitle: "email",
    defaultColumns: ["email", "source", "status", "subscribedAt", "createdAt"],
  },
  fields: [
    { name: "email", type: "email", required: true, unique: true, index: true },
    { name: "source", type: "text", maxLength: 160 },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "ACTIVE",
      options: [
        { label: "Active", value: "ACTIVE" },
        { label: "Unsubscribed", value: "UNSUBSCRIBED" },
      ],
    },
    { name: "subscribedAt", type: "date" },
    { name: "unsubscribedAt", type: "date" },
  ],
  hooks: { afterChange: [sendNewsletterConfirmationHook] },
};

export const Inquiries: CollectionConfig = {
  slug: "inquiries",
  admin: {
    group: "Content Manager",
    listSearchableFields: ["email", "name", "organization"],
    useAsTitle: "name",
    defaultColumns: ["name", "email", "organization", "category", "status", "createdAt"],
  },
  fields: [
    { name: "name", type: "text", required: true, maxLength: 160 },
    { name: "email", type: "email", required: true, index: true },
    { name: "organization", type: "text", required: true, maxLength: 200 },
    { name: "category", type: "text", maxLength: 120 },
    { name: "message", type: "textarea", required: true, maxLength: 10000 },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "PENDING",
      options: [
        { label: "Pending", value: "PENDING" },
        { label: "Responded", value: "RESPONDED" },
        { label: "Archived", value: "ARCHIVED" },
      ],
    },
  ],
  hooks: { afterChange: [sendInquiryNotificationHook] },
};

export const Waitlist: CollectionConfig = {
  slug: "waitlist",
  labels: { singular: "Waitlist Entry", plural: "Waitlist" },
  admin: {
    group: "Content Manager",
    listSearchableFields: ["email", "name"],
    useAsTitle: "email",
    defaultColumns: ["name", "email", "role", "source", "createdAt"],
  },
  fields: [
    { name: "name", type: "text", maxLength: 160 },
    { name: "email", type: "email", required: true, unique: true, index: true },
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "OTHER",
      options: [
        { label: "Young person", value: "YOUNG_PERSON" },
        { label: "Parent or caregiver", value: "PARENT" },
        { label: "Teacher", value: "TEACHER" },
        { label: "School", value: "SCHOOL" },
        { label: "Organization", value: "ORGANIZATION" },
        { label: "Other", value: "OTHER" },
      ],
    },
    {
      name: "source",
      label: "Signed up on",
      type: "text",
      maxLength: 40,
      admin: { readOnly: true, description: "\"pricing\" = the email box on the Pricing page (wants to hear before costs start, and gets 25% off new courses)." },
    },
  ],
  hooks: { afterChange: [sendWaitlistConfirmationHook] },
};

export const AudienceCollections = [Subscribers, Inquiries, Waitlist] as const;
