import fs from "node:fs";
import path from "node:path";

/**
 * Where the Prisma query engine can sit, relative to the folder the server
 * runs in: this package's own folder (scripts), the repository root, or an
 * app two levels down (apps/learn, as on Vercel).
 */
const ENGINE_DIRS = [
  "src/generated/client",
  "packages/db/src/generated/client",
  "../../packages/db/src/generated/client",
];

const isEngineFile = (name: string) => name.startsWith("libquery_engine-") && name.endsWith(".node");

function engineIn(dir: string): string | undefined {
  if (!fs.existsSync(dir)) return undefined;
  const engine = fs.readdirSync(dir).find(isEngineFile);
  return engine ? path.join(dir, engine) : undefined;
}

/**
 * Next.js bundles this package into the app, so Prisma no longer finds its
 * engine next to its own code, and on Vercel the build folder it remembers
 * is gone. This finds the engine the app shipped with (see
 * outputFileTracingIncludes in apps/learn/next.config.ts).
 */
export function findQueryEngine(cwd: string = process.cwd()): string | undefined {
  for (const dir of ENGINE_DIRS) {
    const engine = engineIn(path.resolve(cwd, dir));
    if (engine) return engine;
  }
  return undefined;
}

/** Points Prisma at the engine, unless the environment already chose one. */
export function pointPrismaAtShippedEngine(env: NodeJS.ProcessEnv = process.env): void {
  if (env.PRISMA_QUERY_ENGINE_LIBRARY) return;
  const engine = findQueryEngine();
  if (engine) env.PRISMA_QUERY_ENGINE_LIBRARY = engine;
}
