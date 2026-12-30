import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { findQueryEngine, pointPrismaAtShippedEngine } from "@terralearn/db/query-engine";

const made: string[] = [];

/** A pretend deployment: repo/packages/db/src/generated/client/<engine>, app in repo/apps/learn. */
function fakeDeployment(engineName = "libquery_engine-rhel-openssl-3.0.x.so.node") {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "engine-"));
  made.push(root);
  const clientDir = path.join(root, "packages/db/src/generated/client");
  fs.mkdirSync(clientDir, { recursive: true });
  fs.mkdirSync(path.join(root, "apps/learn"), { recursive: true });
  fs.writeFileSync(path.join(clientDir, "schema.prisma"), "");
  fs.writeFileSync(path.join(clientDir, engineName), "");
  return { root, app: path.join(root, "apps/learn"), engine: path.join(clientDir, engineName) };
}

afterEach(() => {
  for (const dir of made.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

describe("findQueryEngine", () => {
  it("finds the shipped engine from the app's folder, as on Vercel", () => {
    const { app, engine } = fakeDeployment();
    expect(findQueryEngine(app)).toBe(engine);
  });

  it("finds it from the repository root and from the db package", () => {
    const { root, engine } = fakeDeployment();
    expect(findQueryEngine(root)).toBe(engine);
    expect(findQueryEngine(path.join(root, "packages/db"))).toBe(engine);
  });

  it("returns undefined when no engine was shipped", () => {
    const { app, engine } = fakeDeployment();
    fs.rmSync(engine);
    expect(findQueryEngine(app)).toBeUndefined();
  });
});

describe("pointPrismaAtShippedEngine", () => {
  it("keeps an engine the environment already chose", () => {
    const env: NodeJS.ProcessEnv = { PRISMA_QUERY_ENGINE_LIBRARY: "/chosen/engine.node" };
    pointPrismaAtShippedEngine(env);
    expect(env.PRISMA_QUERY_ENGINE_LIBRARY).toBe("/chosen/engine.node");
  });
});
