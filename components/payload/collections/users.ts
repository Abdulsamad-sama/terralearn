import type { Access, CollectionConfig, PayloadRequest } from "payload";
import { buildPasswordResetEmail } from "@/lib/mail";
import { inviteUserEndpoint } from "@/components/payload/collections/invite-user";
import { isSystemAdminRequest, userHasAssignedRole } from "@/components/payload/access/role-access";
import {
  userAfterChange,
  userAfterDelete,
  userAfterLogin,
  userBeforeChange,
  userBeforeDelete,
  userBeforeLogin,
} from "@/components/payload/collections/user-lifecycle";

const panelAccess = async ({ req }: { req: PayloadRequest }): Promise<boolean> => userHasAssignedRole(req, req.user);
const adminOnly: Access = ({ req }) => isSystemAdminRequest(req);

const userReadAccess: Access = async ({ req }) => {
  if (!req.user) return false;
  if (await isSystemAdminRequest(req)) return true;
  return {
    id: {
      equals: req.user.id,
    },
  };
};

export const Users: CollectionConfig = {
  slug: "users",
  auth: {
    depth: 1,
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    forgotPassword: {
      generateEmailHTML: (args) => buildPasswordResetEmail(args?.token).html,
      generateEmailSubject: () => buildPasswordResetEmail(undefined).subject,
    },
  },
  endpoints: [inviteUserEndpoint],
  admin: {
    group: "Settings",
    useAsTitle: "name",
    defaultColumns: ["name", "email", "roleAssignment", "status", "updatedAt"],
    listSearchableFields: ["name", "email"],
    components: {
      edit: {
        beforeDocumentControls: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
      },
      views: {
        list: {
          actions: ["@/components/admin/invite-user-action#InviteUserAction"],
        },
      },
    },
  },
  access: {
    admin: panelAccess,
    create: () => false,
    delete: adminOnly,
    read: userReadAccess,
    update: adminOnly,
  },
  hooks: {
    afterChange: [userAfterChange],
    afterDelete: [userAfterDelete],
    afterLogin: [userAfterLogin],
    beforeChange: [userBeforeChange],
    beforeDelete: [userBeforeDelete],
    beforeLogin: [userBeforeLogin],
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
      admin: { placeholder: "e.g. Amina Okafor" },
    },
    {
      name: "role",
      type: "select",
      required: false,
      options: ["ADMIN", "EDITOR"],
      enumName: "enum_users_role",
      access: { create: () => false, read: () => false, update: () => false },
      admin: { hidden: true, readOnly: true, position: "sidebar" },
    },
    {
      name: "roleAssignment",
      type: "relationship",
      relationTo: "roles",
      admin: { position: "sidebar" },
      access: {
        create: async ({ req }) => isSystemAdminRequest(req),
        update: async ({ req }) => isSystemAdminRequest(req),
      },
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "invited",
      options: [
        { label: "Invited", value: "invited" },
        { label: "Active", value: "active" },
        { label: "Disabled", value: "disabled" },
      ],
      admin: { position: "sidebar" },
    },
  ],
};