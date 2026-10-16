import type { CollectionConfig } from "payload";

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
};

export const Waitlist: CollectionConfig = {
  slug: "waitlist",
  labels: { singular: "Waitlist Entry", plural: "Waitlist" },
  admin: {
    group: "Content Manager",
    listSearchableFields: ["email", "name"],
    useAsTitle: "email",
    defaultColumns: ["name", "email", "role", "createdAt"],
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
  ],
};

export const AudienceCollections = [Subscribers, Inquiries, Waitlist] as const;
