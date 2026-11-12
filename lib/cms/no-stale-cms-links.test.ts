/**
 * Regression guard: ensures no source file contains a hard-coded "/cms" URL
 * literal that should be routed through adminPath() instead.
 *
 * Skipped files / directories:
 *   - node_modules, .next, any *_legacy directory
 *   - *.test.ts files (they may reference expected paths in assertions)
 *   - next.config.ts (the redirect sources legitimately list "/cms/…")
 */
import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

const ROOT = path.resolve(__dirname, "../..");

/** Directories to skip entirely. */
const SKIP_DIRS = new Set(["node_modules", ".next", ".git"]);

/** Individual files to skip (resolved absolute paths). */
const SKIP_FILES = new Set([path.join(ROOT, "next.config.ts")]);

/** Pattern that matches a quoted "/cms" URL literal (not an import path). */
const CMS_URL_RE = /["'`]\/cms[/"'`]/;

function collectFiles(dir: string, results: string[] = []): string[] {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return results;
  }

  for (const entry of entries) {
    // Skip hidden / ignored directories
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) || entry.name.endsWith("_legacy")) continue;
      collectFiles(path.join(dir, entry.name), results);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name);
      if (![".ts", ".tsx", ".js", ".jsx"].includes(ext)) continue;
      // Skip test files
      if (entry.name.includes(".test.")) continue;
      const abs = path.join(dir, entry.name);
      if (SKIP_FILES.has(abs)) continue;
      results.push(abs);
    }
  }
  return results;
}

describe("no stale /cms URL literals", () => {
  it("should have no source file with a hard-coded /cms URL", () => {
    const dirs = ["app", "components", "lib"].map((d) => path.join(ROOT, d));
    const violations: string[] = [];

    for (const dir of dirs) {
      for (const file of collectFiles(dir)) {
        const content = fs.readFileSync(file, "utf8");
        const lines = content.split("\n");
        lines.forEach((line, idx) => {
          // Skip import lines (e.g. from "@/lib/cms/routes")
          if (/^\s*import\s/.test(line)) return;
          if (CMS_URL_RE.test(line)) {
            violations.push(`${path.relative(ROOT, file)}:${idx + 1}: ${line.trim()}`);
          }
        });
      }
    }

    if (violations.length > 0) {
      throw new Error(
        `Found ${violations.length} stale /cms URL literal(s).\n` +
          `Replace with adminPath() from @/lib/cms/routes:\n\n` +
          violations.map((v) => `  ${v}`).join("\n"),
      );
    }

    expect(violations).toHaveLength(0);
  });
});

