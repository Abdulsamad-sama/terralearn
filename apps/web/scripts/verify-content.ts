import dns from "node:dns";
import net from "node:net";
dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamily === "function") {
  net.setDefaultAutoSelectFamily(false);
}

import { config as loadDotEnv } from "dotenv";
loadDotEnv({ path: ".env", quiet: true });
loadDotEnv({ path: ".env.local", override: true, quiet: true });

import { getPayload } from "payload";

const REQUIRED_PAGE_SLUGS = [
  "about",
  "impact",
  "partners",
  "get-involved",
  "contact",
  "privacy",
  "terms",
] as const;

async function verifyContent() {
  const { default: config } = await import("@/payload.config");
  const payload = await getPayload({ config });
  let hasErrors = false;

  try {
    const home = await payload.findGlobal({
      slug: "home",
      depth: 0,
      overrideAccess: true,
      draft: false,
    });

    if (!home || !home.sections || home.sections.length === 0) {
      console.error("[verify:content] CMS BLOCKER: Home global is missing or has no published sections.");
      hasErrors = true;
    } else {
      console.info("[verify:content] OK: Home global is published with sections.");
    }

    for (const slug of REQUIRED_PAGE_SLUGS) {
      const result = await payload.find({
        collection: "pages",
        where: {
          and: [
            { slug: { equals: slug } },
            { _status: { equals: "published" } },
          ],
        },
        limit: 1,
        depth: 0,
        overrideAccess: true,
        draft: false,
      });

      const page = result.docs[0];
      if (!page) {
        console.error(`[verify:content] CMS BLOCKER: Page "/${slug}" is missing or unpublished.`);
        hasErrors = true;
      } else {
        console.info(`[verify:content] OK: Page "/${slug}" is published.`);
      }
    }
  } finally {
    await payload.destroy();
  }

  if (hasErrors) {
    console.error("[verify:content] Content verification failed.");
    process.exit(1);
  } else {
    console.info("[verify:content] All required content is published.");
    process.exit(0);
  }
}

void verifyContent().catch((error) => {
  console.error("[verify:content] Fatal error during verification:", error);
  process.exit(1);
});
