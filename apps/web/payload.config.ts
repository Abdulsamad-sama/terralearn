import dns from "node:dns";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamily === "function") {
  net.setDefaultAutoSelectFamily(false);
}
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import sharp from "sharp";
import { buildConfig } from "payload";
import { env } from "@/lib/env";
import { createPayloadEmailAdapter } from "@/lib/mail";
import { applyCollectionPolicies, applyGlobalPolicies } from "@/components/payload/access/collection-policies";
import { buildPermissionResources } from "@/components/payload/access/resources";
import { AuditLogs } from "@/components/payload/collections/audit-logs";
import { Categories } from "@/components/payload/collections/categories";
import { FAQ } from "@/components/payload/collections/faq";
import { Logos } from "@/components/payload/collections/logos";
import { Media } from "@/components/payload/collections/media";
import { Pages } from "@/components/payload/collections/pages";
import { createRolesCollection } from "@/components/payload/collections/roles";
import { seedSystemRoles } from "@/components/payload/collections/seed-system-roles";
import { Testimonials } from "@/components/payload/collections/testimonials";
import { Users } from "@/components/payload/collections/users";
import { Videos } from "@/components/payload/collections/videos";
import { SdgGoals } from "@/components/payload/collections/sdg-goals";
import { CollectionDefinitions } from "@/components/payload/collections/programs";
import { AudienceCollections } from "@/components/payload/collections/audience";
import { EmailPreferences } from "@/components/payload/collections/email-preferences";
import { Broadcasts, BroadcastDeliveries } from "@/components/payload/collections/broadcasts";
import { Home } from "@/components/payload/globals/home";
import { HomePage } from "@/components/payload/globals/home-page";
import { AboutPage } from "@/components/payload/globals/about-page";
import { SchoolsPage } from "@/components/payload/globals/schools-page";
import { FaqsPage } from "@/components/payload/globals/faqs-page";
import { PricingPage } from "@/components/payload/globals/pricing-page";
import { LibraryPage } from "@/components/payload/globals/library-page";
import { DemoPage, PartnerPage } from "@/components/payload/globals/enquiry-pages";
import { LearnerHome } from "@/components/payload/globals/learner-home";
import { SiteSettings } from "@/components/payload/globals/site-settings";
import { Navigation } from "@/components/payload/globals/navigation";
import { Footer } from "@/components/payload/globals/footer";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const phaseFourCollections = [
  Users, Media, AuditLogs, Videos, Categories, SdgGoals, Pages, FAQ, Testimonials, Logos,
  ...CollectionDefinitions, ...AudienceCollections, EmailPreferences, Broadcasts, BroadcastDeliveries,
];
const phaseFourGlobals = [Home, HomePage, AboutPage, SchoolsPage, FaqsPage, PricingPage, LibraryPage, DemoPage, PartnerPage, LearnerHome, SiteSettings, Navigation, Footer];
const permissionResources = buildPermissionResources(phaseFourCollections, phaseFourGlobals);
const Roles = createRolesCollection(permissionResources);

export default buildConfig({
  admin: {
    user: "users",
    theme: "light",
    timezones: { defaultTimezone: "Africa/Lagos" },
    meta: {
      titleSuffix: " - TerraLearn CMS",
      robots: "noindex, nofollow",
      icons: [
        { rel: "icon", type: "image/png", url: "/favicon-32x32.png" },
        { rel: "apple-touch-icon", type: "image/png", url: "/apple-touch-icon.png" },
      ],
    },
    components: {
      providers: ["@/components/admin/ios-drawer-scroll-fix#IosDrawerScrollFix"],
      actions: ["@/components/admin/cms-guide-help-button#CMSGuideHelpButton"],
      Nav: "@/components/admin/payload-admin-nav#PayloadAdminNav",
      graphics: {
        Icon: "@/components/admin/terralearn-admin-graphics#TerraLearnAdminIcon",
        Logo: "@/components/admin/terralearn-admin-graphics#TerraLearnAdminLogo",
      },
      views: {
          dashboard: { Component: "@/components/admin/cms-dashboard#CMSDashboard" },
          guide: { Component: "@/components/admin/cms-guide#CMSGuide", path: "/guide", exact: true },
          inviteUser: { Component: "@/components/admin/invite-user-view#InviteUserView", path: "/invite-user", exact: true },
          setPassword: { Component: "@/components/admin/set-password-view#SetPasswordView", path: "/reset/:token", exact: true },
          createFirstUser: { Component: "@/components/admin/create-first-user-view#CreateFirstUserView" },
          login: { Component: "@/components/admin/cms-login-view#CMSLoginView" },
        },
    },
    importMap: {
      baseDir: dirname,
      importMapFile: path.resolve(dirname, "app/(payload)/admin/importMap.js"),
    },
  },
  collections: applyCollectionPolicies([...phaseFourCollections, Roles], permissionResources),
  db: postgresAdapter({
    pool: {
      connectionString: env.PAYLOAD_DATABASE_URL,
      connectionTimeoutMillis: 60000,
      idleTimeoutMillis: 30000,
      max: 5,
      // @ts-expect-error pg.Pool accepts family: 4 to force IPv4 and prevent IPv6 connection timeouts on dual-stack hosts
      family: 4,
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
  onInit: (payload) => seedSystemRoles(payload, permissionResources),
  serverURL: env.NEXT_PUBLIC_SERVER_URL,
  secret: env.PAYLOAD_SECRET,
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
});