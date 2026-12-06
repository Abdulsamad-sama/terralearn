import type { Access, CollectionConfig } from "payload";
import { isSystemAdminRequest } from "@/components/payload/access/role-access";

const adminOnly: Access = ({ req }) => isSystemAdminRequest(req);

export const AuditLogs: CollectionConfig<"audit-logs"> = {
  slug: "audit-logs",
  defaultSort: "-createdAt",
  admin: {
    group: "Settings",
    useAsTitle: "entityLabel",
    defaultColumns: ["createdAt", "actorName", "action", "entityType", "entityLabel"],
    listSearchableFields: ["actorName", "action", "entityType", "entityLabel"],
    components: {
      edit: {
        beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
      },
    },
    description: "Read-only record of important content, user and role changes.",
  },
  disableBulkDelete: true,
  disableBulkEdit: true,
  access: {
    admin: ({ req }) => isSystemAdminRequest(req),
    create: () => false,
    delete: () => false,
    read: adminOnly,
    update: () => false,
  },
  fields: [
    { name: "actor", type: "relationship", relationTo: "users", admin: { readOnly: true } },
    { name: "actorName", type: "text", admin: { readOnly: true } },
    { name: "action", type: "text", required: true, index: true, admin: { readOnly: true } },
    { name: "entityType", type: "text", required: true, index: true, admin: { readOnly: true } },
    { name: "entityId", type: "text", required: true, admin: { readOnly: true } },
    { name: "entityLabel", type: "text", required: true, admin: { readOnly: true } },
    { name: "metadata", type: "json", admin: { readOnly: true } },
  ],
};
