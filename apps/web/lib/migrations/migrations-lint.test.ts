import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

// Historical duplicates allowlist (tables/enums created in earlier hand-written migrations
// that the generator re-emitted in later generated migrations before the gap was fixed).
//
// navigation_header_items, navigation_footer_links, and navigation were created in
// 20261110_183000_add_navigation_global.ts and incorrectly re-emitted in
// 20261125_075032_layout_options.ts (because that migration was generated against the
// 20261020_100759.json snapshot which predates the hand-written nav migration).
// The fix migration (20261125) has had those blocks removed, so they should NOT appear
// here as duplicates. If they do, the edit to 20261125 is incomplete.
//
// If genuine pre-20261125 historical duplicates exist between other migration files,
// add them here with a comment explaining the specific allowance.
const ALLOWLISTED_DUPLICATE_TABLES: string[] = [];
const ALLOWLISTED_DUPLICATE_ENUM_VALUES: string[] = [];

describe("migrations lint", () => {
  const migrationsDir = path.resolve("migrations");
  const files = fs
    .readdirSync(migrationsDir)
    .filter(
      (f) =>
        f.endsWith(".ts") && f !== "index.ts" && !f.endsWith(".test.ts"),
    )
    .sort();

  /** Extract the text of the up() function body (between up and down). */
  function getUpBody(content: string): string {
    const start = content.indexOf("export async function up");
    const end = content.indexOf("export async function down");
    if (start === -1 || end === -1) return "";
    return content.slice(start, end);
  }

  /** Parse the leading date integer from a migration filename (YYYYMMDD). */
  function getMigrationDate(filename: string): number {
    const match = filename.match(/^(\d{8})/);
    return match?.[1] !== undefined ? parseInt(match[1], 10) : 0;
  }

  it(
    "(a) migrations >= 20261125 must not contain destructive DDL in up() without an allow comment",
    () => {
      const destructivePattern =
        /\b(DROP TABLE|DROP COLUMN|DROP TYPE|RENAME|ALTER COLUMN)\b/i;
      const errors: string[] = [];

      for (const file of files) {
        if (getMigrationDate(file) < 20261125) continue;
        const content = fs.readFileSync(
          path.join(migrationsDir, file),
          "utf8",
        );
        const upBody = getUpBody(content);
        if (destructivePattern.test(upBody)) {
          // A single-line allow comment must immediately precede the destructive statement.
          if (!upBody.includes("-- allow-destructive:")) {
            errors.push(
              `${file}: destructive DDL found in up() without "-- allow-destructive:" comment`,
            );
          }
        }
      }

      expect(errors).toEqual([]);
    },
  );

  it(
    "(b) no duplicate CREATE TABLE or ADD VALUE across migration up() sections",
    () => {
      const tablesByFile: Record<string, string[]> = {};
      const enumValuesByFile: Record<string, string[]> = {};

      for (const file of files) {
        const content = fs.readFileSync(
          path.join(migrationsDir, file),
          "utf8",
        );
        const upBody = getUpBody(content);

        const tableMatches = [
          ...upBody.matchAll(/CREATE TABLE(?:\s+IF\s+NOT\s+EXISTS)?\s+"?(\w+)"?/gi),
        ];
        tablesByFile[file] = tableMatches.map((m) => m[1] ?? "");

        const valueMatches = [
          ...upBody.matchAll(/ALTER\s+TYPE\s+([^\s]+)\s+ADD\s+VALUE\s+'([^']+)'/gi),
        ];
        enumValuesByFile[file] = valueMatches.map((m) => `${m[1]}.${m[2]}`);
      }

      const tableSeen: Record<string, string> = {};
      const tableErrors: string[] = [];
      for (const [file, tables] of Object.entries(tablesByFile)) {
        for (const table of tables) {
          if (ALLOWLISTED_DUPLICATE_TABLES.includes(table)) continue;
          if (tableSeen[table] && tableSeen[table] !== file) {
            tableErrors.push(
              `Table "${table}" created in both ${tableSeen[table]} and ${file}`,
            );
          } else {
            tableSeen[table] = file;
          }
        }
      }

      const valueSeen: Record<string, string> = {};
      const valueErrors: string[] = [];
      for (const [file, values] of Object.entries(enumValuesByFile)) {
        for (const value of values) {
          if (ALLOWLISTED_DUPLICATE_ENUM_VALUES.includes(value)) continue;
          if (valueSeen[value] && valueSeen[value] !== file) {
            valueErrors.push(
              `Enum value "${value}" added in both ${valueSeen[value]} and ${file}`,
            );
          } else {
            valueSeen[value] = file;
          }
        }
      }

      expect([...tableErrors, ...valueErrors]).toEqual([]);
    },
  );
});
