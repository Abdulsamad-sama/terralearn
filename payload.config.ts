import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import sharp from "sharp";
import { buildConfig } from "payload";
import { env } from "@/lib/env";
import { createPayloadEmailAdapter } from "@/lib/mail";
import { applyCollectionPolicies, applyGlobalPolicies } from "@/payload/access/collection-policies";
import { buildPermissionResources } from "@/payload/access/resources";
import { AuditLogs } from "@/payload/collections/audit-logs";
import { Categories } from "@/payload/collections/categories";
import { Media } from "@/payload/collections/media";
import { createRolesCollection } from "@/payload/collections/roles";
import { seedSystemRoles } from "@/payload/collections/seed-system-roles";
import { Users } from "@/payload/collections/users";
import { Videos } from "@/payload/collections/videos";
import { CollectionDefinitions } from "@/payload/collections/programs";
import { AudienceCollections } from "@/payload/collections/audience";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const phaseThreeCollections = [Users, Media, AuditLogs, Videos, Categories, ...CollectionDefinitions, ...AudienceCollections];
const permissionResources = buildPermissionResources(phaseThreeCollections, []);
const Roles = createRolesCollection(permissionResources);

export default buildConfig({
  admin: {
    user: "users",
    timezones: { defaultTimezone: "Africa/Lagos" },
    importMap: {
      baseDir: dirname,
      importMapFile: path.resolve(dirname, "app/(payload)/cms/importMap.js"),
    },
  },
  collections: applyCollectionPolicies([...phaseThreeCollections, Roles], permissionResources),
  db: postgresAdapter({
    pool: {
      connectionString: env.PAYLOAD_DATABASE_URL,
    },
    push: false,
    migrationDir: path.resolve(dirname, "migrations"),
  }),
  email: createPayloadEmailAdapter(),
  editor: lexicalEditor(),
  globals: applyGlobalPolicies([], permissionResources),
  plugins: [
    s3Storage({
      bucket: env.R2_BUCKET_NAME,
      clientUploads: true,
      collections: {
        media: true,
      },
      config: {
        credentials: {
          accessKeyId: env.R2_ACCESS_KEY_ID,
          secretAccessKey: env.R2_SECRET_ACCESS_KEY,
        },
        endpoint: env.R2_ENDPOINT,
        forcePathStyle: true,
        region: "auto",
      },
    }),
  ],
  routes: {
    admin: "/cms",
  },
  onInit: (payload) => seedSystemRoles(payload, permissionResources),
  serverURL: env.NEXT_PUBLIC_SERVER_URL,
  secret: env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
});