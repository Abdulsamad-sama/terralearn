import type { Access, CollectionBeforeChangeHook, CollectionConfig } from "payload";

const adminOnly: Access = ({ req }) => req.user?.role === "ADMIN";

const setFirstUserAsAdmin: CollectionBeforeChangeHook = async ({ data, operation, req }) => {
  if (operation !== "create") return data;

  const existingUsers = await req.payload.find({
    collection: "users",
    depth: 0,
    limit: 1,
    overrideAccess: true,
    req,
  });

  return existingUsers.docs.length === 0 ? { ...data, role: "ADMIN" } : data;
};

export const Users: CollectionConfig = {
  slug: "users",
  auth: true,
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "email", "role", "updatedAt"],
  },
  access: {
    admin: ({ req }) => {
      const role = req.user?.role;
      return role === "ADMIN" || role === "EDITOR";
    },
    create: adminOnly,
    delete: adminOnly,
    read: adminOnly,
    update: adminOnly,
  },
  hooks: {
    beforeChange: [setFirstUserAsAdmin],
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
    },
    {
      name: "role",
      type: "select",
      required: true,
      options: ["ADMIN", "EDITOR"],
      admin: {
        position: "sidebar",
      },
    },
  ],
};