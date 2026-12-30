import dns from "node:dns";
import net from "node:net";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config as loadDotEnv } from "dotenv";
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

export interface MigrationRow {
  id?: number | string;
  name: string;
  batch?: number | string | null;
}

export interface MigrationClassification {
  hasDevMarker: boolean;
  devMarkerRows: MigrationRow[];
  executed: string[];
  pending: string[];
  unknownInDb: string[];
}

export function classifyMigrationState(
  migrationFiles: string[],
  dbRows: MigrationRow[]
): MigrationClassification {
  const normalizedFiles = migrationFiles
    .map((f) => (f.endsWith(".ts") ? f.slice(0, -3) : f))
    .filter((f) => f !== "index");

  const devMarkerRows = dbRows.filter((r) => Number(r.batch) === -1);
  const hasDevMarker = devMarkerRows.length > 0;

  const appliedInDb = new Set(
    dbRows.filter((r) => Number(r.batch) !== -1).map((r) => r.name)
  );

  const executed = normalizedFiles.filter((f) => appliedInDb.has(f));
  const pending = normalizedFiles.filter((f) => !appliedInDb.has(f));

  const fileSet = new Set(normalizedFiles);
  const unknownInDb = dbRows
    .filter((r) => Number(r.batch) !== -1 && !fileSet.has(r.name))
    .map((r) => r.name);

  return {
    hasDevMarker,
    devMarkerRows,
    executed,
    pending,
    unknownInDb,
  };
}

export function getMigrationFilesFromDir(dirPath: string): string[] {
  if (!fs.existsSync(dirPath)) {
    return [];
  }
  return fs
    .readdirSync(dirPath)
    .filter((file) => file.endsWith(".ts") && file !== "index.ts")
    .sort();
}

export async function fetchMigrationRows(payload: {
  db: {
    drizzle?: unknown;
    execute: (args: { drizzle?: unknown; raw: string }) => Promise<{ rows: unknown[] }>;
  };
}): Promise<{ tableExists: boolean; rows: MigrationRow[] }> {
  const checkResult = await payload.db.execute({
    drizzle: payload.db.drizzle,
    raw: `SELECT to_regclass('"payload_migrations"') AS exists;`,
  });

  const [checkRow] = checkResult.rows as unknown as [{ exists?: string | null } | undefined];
  if (!checkRow || !checkRow.exists) {
    return { tableExists: false, rows: [] };
  }

  const result = await payload.db.execute({
    drizzle: payload.db.drizzle,
    raw: `SELECT id, name, batch FROM "payload_migrations" ORDER BY id ASC;`,
  });

  return {
    tableExists: true,
    rows: result.rows as MigrationRow[],
  };
}

export function formatReport(
  classification: MigrationClassification,
  tableExists: boolean,
  totalFiles: number
): string {
  const lines: string[] = [
    "============================================================",
    "              PAYLOAD MIGRATION STATE CHECK                 ",
    "============================================================",
    `Table 'payload_migrations': ${tableExists ? "Found" : "Not Found (No migrations recorded)"}`,
    `Total migration files on disk: ${totalFiles}`,
    "",
  ];

  if (classification.hasDevMarker) {
    lines.push(
      "❌ DEV-MODE MARKER DETECTED (batch = -1):",
      "   This database was previously modified by Payload dev-mode dynamic schema push.",
      "   Running 'payload migrate' will trigger an interactive data-loss prompt or fail.",
      `   Dev marker rows found: ${classification.devMarkerRows.length}`,
      ...classification.devMarkerRows.map(
        (r) => `     - id: ${r.id ?? "?"}, name: "${r.name}", batch: ${r.batch}`
      ),
      "   Action required: Fix schema state and remove the dev marker before proceeding.",
      ""
    );
  } else {
    lines.push("✓ Dev-mode marker check: PASSED (no batch = -1 rows detected)", "");
  }

  lines.push(`Applied Migrations (${classification.executed.length}/${totalFiles}):`);
  if (classification.executed.length === 0) {
    lines.push("  (none)");
  } else {
    for (const name of classification.executed) {
      lines.push(`  [✓] ${name}`);
    }
  }
  lines.push("");

  lines.push(`Pending Migrations (${classification.pending.length}/${totalFiles}):`);
  if (classification.pending.length === 0) {
    lines.push("  (none - all migrations applied)");
  } else {
    for (const name of classification.pending) {
      lines.push(`  [ ] ${name}`);
    }
  }
  lines.push("");

  if (classification.unknownInDb.length > 0) {
    lines.push(`Unknown Migrations in Database (${classification.unknownInDb.length}):`);
    for (const name of classification.unknownInDb) {
      lines.push(`  [?] ${name} (in DB but not on disk)`);
    }
    lines.push("");
  }

  lines.push("============================================================");
  return lines.join("\n");
}

export async function checkMigrationState(migrationsDir?: string): Promise<{
  classification: MigrationClassification;
  hasDevMarker: boolean;
}> {
  const targetDir =
    migrationsDir ||
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "migrations");

  const files = getMigrationFilesFromDir(targetDir);

  const { default: config } = await import("@/payload.config");
  const payload = await getPayload({
    config,
    disableOnInit: true,
    key: "check-migration-state",
  });

  try {
    const db = payload.db as {
      drizzle?: unknown;
      execute?: (args: { drizzle?: unknown; raw: string }) => Promise<{ rows: unknown[] }>;
    };
    if (typeof db.execute !== "function") {
      throw new Error("Payload database adapter does not expose execute().");
    }
    const { tableExists, rows } = await fetchMigrationRows({
      db: { drizzle: db.drizzle, execute: db.execute.bind(db) },
    });
    const classification = classifyMigrationState(files, rows);
    const report = formatReport(classification, tableExists, files.length);
    console.info(report);

    return {
      classification,
      hasDevMarker: classification.hasDevMarker,
    };
  } finally {
    await payload.destroy();
  }
}

const isEntrypoint =
  process.argv[1] &&
  (fileURLToPath(import.meta.url) === path.resolve(process.argv[1]) ||
    process.argv[1].endsWith("check-migration-state.ts"));

if (isEntrypoint) {
  void checkMigrationState()
    .then(({ hasDevMarker }) => {
      if (hasDevMarker) {
        console.error(
          "\nERROR: Database contains a batch = -1 dev marker. Aborting with exit code 1 to prevent hanging on interactive prompts."
        );
        process.exit(1);
      }
      process.exit(0);
    })
    .catch((error: unknown) => {
      console.error("Migration state check failed with error:", error);
      process.exit(1);
    });
}

