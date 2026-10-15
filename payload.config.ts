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
import { FAQ } from "@/payload/collections/faq";
import { Logos } from "@/payload/collections/logos";
import { Media } from "@/payload/collections/media";
import { Pages } from "@/payload/collections/pages";
import { createRolesCollection } from "@/payload/collections/roles";
import { seedSystemRoles } from "@/payload/collections/seed-system-roles";
import { Testimonials } from "@/payload/collections/testimonials";
import { Users } from "@/payload/collections/users";
import { Videos } from "@/payload/collections/videos";
import { CollectionDefinitions } from "@/payload/collections/programs";
import { AudienceCollections } from "@/payload/collections/audience";
import { Home } from "@/payload/globals/home";
import { SiteSettings } from "@/payload/globals/site-settings";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const phaseFourCollections = [
  Users, Media, AuditLogs, Videos, Categories, Pages, FAQ, Testimonials, Logos,
  ...CollectionDefinitions, ...AudienceCollections,
];
const phaseFourGlobals = [Home, SiteSettings];
const permissionResources = buildPermissionResources(phaseFourCollections, phaseFourGlobals);
const Roles = createRolesCollection(permissionResources);

export default buildConfig({
  admin: {
    user: "users",
    timezones: { defaultTimezone: "Africa/Lagos" },
    components: {
      actions: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
    },
    importMap: {
      baseDir: dirname,
      importMapFile: path.resolve(dirname, "app/(payload)/cms/importMap.js"),
    },
  },
  collections: applyCollectionPolicies([...phaseFourCollections, Roles], permissionResources),
  db: postgresAdapter({
    pool: {
      connectionString: env.PAYLOAD_DATABASE_URL,
    },
    push: false,
    migrationDir: path.resolve(dirname, "migrations"),
  }),
  email: createPayloadEmailAdapter(),
  editor: lexicalEditor(),
  globals: applyGlobalPolicies(phaseFourGlobals, permissionResources),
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