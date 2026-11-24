import dns from "node:dns";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config as loadDotEnv } from "dotenv";
import type { Payload } from "payload";
import { getPayload } from "payload";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamily === "function") {
  net.setDefaultAutoSelectFamily(false);
}

const cliDatabaseUrl = process.env.PAYLOAD_DATABASE_URL;
loadDotEnv({ path: ".env", quiet: true });
loadDotEnv({ path: ".env.local", override: true, quiet: true });
if (cliDatabaseUrl) {
  process.env.PAYLOAD_DATABASE_URL = cliDatabaseUrl;
}

export type BackfillResult = {
  collection: string;
  docsFound: number;
  versionsCreated: number;
  skipped: number;
};

export type BackfillOptions = {
  dryRun?: boolean;
};

export function hasDrafts(versions: unknown): boolean {
  return Boolean(
    versions &&
      typeof versions === "object" &&
      "drafts" in versions &&
      Boolean((versions as { drafts?: unknown }).drafts)
  );
}

export async function backfillCollection(
  payload: Payload,
  collectionSlug: string,
  options?: BackfillOptions
): Promise<BackfillResult> {
  const collection = payload.config.collections.find((c) => c.slug === collectionSlug);
  if (!collection || !hasDrafts(collection.versions)) {
    return {
      collection: collectionSlug,
      docsFound: 0,
      versionsCreated: 0,
      skipped: 0,
    };
  }

  let page = 1;
  let hasNextPage = true;
  let docsFound = 0;
  let versionsCreated = 0;
  let skipped = 0;

  while (hasNextPage) {
    const result = await payload.find({
      collection: collectionSlug as any,
      draft: false,
      depth: 0,
      overrideAccess: true,
      limit: 100,
      page,
    });

    for (const doc of result.docs) {
      docsFound += 1;
      const countRes = await payload.countVersions({
        collection: collectionSlug as any,
        where: { parent: { equals: doc.id } },
        overrideAccess: true,
      });

      if (countRes.totalDocs === 0) {
        if (options?.dryRun) {
          console.info(
            `[dry-run] Would create version for collection "${collectionSlug}" doc ID ${doc.id}`
          );
          versionsCreated += 1;
        } else {
          await payload.db.createVersion({
            autosave: false,
            collectionSlug: collectionSlug as any,
            createdAt: (doc.createdAt as string) || new Date().toISOString(),
            parent: doc.id,
            returning: false,
            updatedAt: (doc.updatedAt as string) || new Date().toISOString(),
            versionData: {
              ...doc,
              _status: ((doc as Record<string, unknown>)._status as string) || "published",
            },
          });
          versionsCreated += 1;
          console.info(`Created version for collection "${collectionSlug}" doc ID ${doc.id}`);
        }
      } else {
        skipped += 1;
      }
    }

    hasNextPage = result.hasNextPage;
    page += 1;
  }

  return {
    collection: collectionSlug,
    docsFound,
    versionsCreated,
    skipped,
  };
}

export async function backfillGlobal(
  payload: Payload,
  globalSlug: string,
  options?: BackfillOptions
): Promise<BackfillResult> {
  const global = payload.config.globals.find((g) => g.slug === globalSlug);
  if (!global || !hasDrafts(global.versions)) {
    return {
      collection: globalSlug,
      docsFound: 0,
      versionsCreated: 0,
      skipped: 0,
    };
  }

  const globalDoc = await payload.findGlobal({
    slug: globalSlug as any,
    depth: 0,
    draft: false,
    overrideAccess: true,
  });

  const hasDoc = Boolean(
    globalDoc &&
      typeof globalDoc === "object" &&
      Object.keys(globalDoc).length > 0 &&
      ((globalDoc as Record<string, unknown>).id != null ||
        (globalDoc as Record<string, unknown>).createdAt != null ||
        (globalDoc as Record<string, unknown>).globalType != null ||
        (globalDoc as Record<string, unknown>).sections != null)
  );

  if (!hasDoc) {
    return {
      collection: globalSlug,
      docsFound: 0,
      versionsCreated: 0,
      skipped: 0,
    };
  }

  const docsFound = 1;
  const countRes = await payload.countGlobalVersions({
    global: globalSlug as any,
    overrideAccess: true,
  });

  if (countRes.totalDocs === 0) {
    if (options?.dryRun) {
      console.info(`[dry-run] Would create version for global "${globalSlug}"`);
      return {
        collection: globalSlug,
        docsFound,
        versionsCreated: 1,
        skipped: 0,
      };
    }

    await payload.db.createGlobalVersion({
      autosave: false,
      createdAt:
        ((globalDoc as Record<string, unknown>).createdAt as string) || new Date().toISOString(),
      globalSlug: globalSlug as any,
      returning: false,
      updatedAt:
        ((globalDoc as Record<string, unknown>).updatedAt as string) || new Date().toISOString(),
      versionData: {
        ...globalDoc,
        _status: ((globalDoc as Record<string, unknown>)._status as string) || "published",
      },
    });

    console.info(`Created version for global "${globalSlug}"`);
    return {
      collection: globalSlug,
      docsFound,
      versionsCreated: 1,
      skipped: 0,
    };
  }

  return {
    collection: globalSlug,
    docsFound,
    versionsCreated: 0,
    skipped: 1,
  };
}

export async function backfillAll(
  payload: Payload,
  options?: BackfillOptions
): Promise<BackfillResult[]> {
  const results: BackfillResult[] = [];

  for (const collection of payload.config.collections) {
    if (hasDrafts(collection.versions)) {
      const res = await backfillCollection(payload, collection.slug, options);
      results.push(res);
    }
  }

  for (const global of payload.config.globals) {
    if (hasDrafts(global.versions)) {
      const res = await backfillGlobal(payload, global.slug, options);
      results.push(res);
    }
  }

  return results;
}

export function printSummaryTable(results: BackfillResult[]): void {
  const formatted = results.map((r) => ({
    collection: r.collection,
    "docs found": r.docsFound,
    "versions created": r.versionsCreated,
    skipped: r.skipped,
  }));
  console.table(formatted);
}

export async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const { default: config } = await import("@/payload.config");
  const payload = await getPayload({
    config,
    disableOnInit: true,
    key: dryRun ? "backfill-versions-dry-run" : "backfill-versions",
  });

  try {
    if (dryRun) {
      console.info("Running backfill in DRY-RUN mode. No changes will be written.\n");
    } else {
      console.info("Running backfill...\n");
    }

    const results = await backfillAll(payload, { dryRun });

    console.info("\nBackfill Summary:");
    printSummaryTable(results);
  } finally {
    await payload.destroy();
  }
}

const isEntrypoint =
  process.argv[1] &&
  (fileURLToPath(import.meta.url) === path.resolve(process.argv[1]) ||
    process.argv[1].endsWith("backfill-versions.ts"));

if (isEntrypoint) {
  void main()
    .then(() => {
      process.exit(0);
    })
    .catch((error: unknown) => {
      console.error("Backfill failed:", error);
      process.exit(1);
    });
}

