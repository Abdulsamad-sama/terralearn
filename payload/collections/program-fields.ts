import { APIError, type CollectionBeforeChangeHook, type Field } from "payload";
import { isRecord } from "@/payload/access/resources";

function valueFor(data: unknown, originalDoc: unknown, key: string): unknown {
  if (isRecord(data) && data[key] !== undefined) return data[key];
  return isRecord(originalDoc) ? originalDoc[key] : undefined;
}

function isValidHttpsUrl(value: unknown): boolean {
  if (typeof value !== "string") return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function validateProgramData(data: unknown, originalDoc: unknown): string | true {
  const startsAt = valueFor(data, originalDoc, "startsAt");
  const endsAt = valueFor(data, originalDoc, "endsAt");
  const ctaUrl = valueFor(data, originalDoc, "ctaUrl");
  const ctaLabel = valueFor(data, originalDoc, "ctaLabel");

  const start = typeof startsAt === "string" || startsAt instanceof Date ? new Date(startsAt) : null;
  const end = typeof endsAt === "string" || endsAt instanceof Date ? new Date(endsAt) : null;
  if (start && Number.isNaN(start.getTime())) return "Start date is invalid.";
  if (end && Number.isNaN(end.getTime())) return "End date is invalid.";
  if (start && end && end < start) return "End date must be on or after start date.";

  if (ctaUrl !== null && ctaUrl !== undefined && ctaUrl !== "") {
    if (!isValidHttpsUrl(ctaUrl)) return "Registration links must use HTTPS.";
    if (typeof ctaLabel !== "string" || ctaLabel.trim().length === 0) {
      return "A CTA label is required when a registration URL is set.";
    }
  }

  return true;
}

export const validateProgramFields: CollectionBeforeChangeHook = async ({ data, originalDoc }) => {
  const validation = validateProgramData(data, originalDoc);
  if (validation !== true) throw new APIError(validation, 400);
  return data;
};

export function createProgramFields(): Field[] {
  return [
  { name: "title", type: "text", required: true, maxLength: 255 },
  { name: "slug", type: "text", required: true, unique: true, index: true },
  { name: "description", type: "textarea", maxLength: 10000 },
  { name: "targetAudience", type: "text", maxLength: 255 },
  { name: "launchText", type: "text", maxLength: 120 },
  { name: "flyer", type: "upload", relationTo: "media" },
  {
    name: "startsAt",
    type: "date",
    timezone: true,
    admin: { date: { pickerAppearance: "dayAndTime" } },
  },
  {
    name: "endsAt",
    type: "date",
    timezone: true,
    admin: { date: { pickerAppearance: "dayAndTime" } },
  },
  {
    name: "ctaUrl",
    type: "text",
    maxLength: 2048,
    validate: (value: unknown) => value === undefined || value === null || value === "" || isValidHttpsUrl(value)
      ? true
      : "Registration links must use HTTPS.",
  },
  {
    name: "ctaLabel",
    type: "text",
    maxLength: 120,
  },
  ];
}
