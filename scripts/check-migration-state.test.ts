import { describe, expect, it } from "vitest";
import {
  classifyMigrationState,
  formatReport,
  getMigrationFilesFromDir,
  type MigrationRow,
} from "./check-migration-state";

describe("classifyMigrationState", () => {
  it("detects clean state with all migrations executed and no dev marker", () => {
    const files = [
      "20261014_230157_phase1_roles_access",
      "20261015_021957_phase2_videos_categories",
    ];
    const dbRows: MigrationRow[] = [
      { id: 1, name: "20261014_230157_phase1_roles_access", batch: 1 },
      { id: 2, name: "20261015_021957_phase2_videos_categories", batch: 2 },
    ];

    const result = classifyMigrationState(files, dbRows);

    expect(result.hasDevMarker).toBe(false);
    expect(result.devMarkerRows).toEqual([]);
    expect(result.executed).toEqual([
      "20261014_230157_phase1_roles_access",
      "20261015_021957_phase2_videos_categories",
    ]);
    expect(result.pending).toEqual([]);
    expect(result.unknownInDb).toEqual([]);
  });

  it("detects batch = -1 dev marker when present as number", () => {
    const files = ["20261014_230157_phase1_roles_access"];
    const dbRows: MigrationRow[] = [
      { id: 1, name: "dev", batch: -1 },
      { id: 2, name: "20261014_230157_phase1_roles_access", batch: 1 },
    ];

    const result = classifyMigrationState(files, dbRows);

    expect(result.hasDevMarker).toBe(true);
    expect(result.devMarkerRows).toHaveLength(1);
    expect(result.devMarkerRows[0]?.name).toBe("dev");
    expect(result.devMarkerRows[0]?.batch).toBe(-1);
    expect(result.executed).toEqual(["20261014_230157_phase1_roles_access"]);
    expect(result.pending).toEqual([]);
  });

  it("detects batch = -1 dev marker when present as string '-1'", () => {
    const files = ["20261014_230157_phase1_roles_access"];
    const dbRows: MigrationRow[] = [
      { id: 1, name: "dev", batch: "-1" },
      { id: 2, name: "20261014_230157_phase1_roles_access", batch: "1" },
    ];

    const result = classifyMigrationState(files, dbRows);

    expect(result.hasDevMarker).toBe(true);
    expect(result.devMarkerRows).toHaveLength(1);
    expect(result.devMarkerRows[0]?.batch).toBe("-1");
    expect(result.executed).toEqual(["20261014_230157_phase1_roles_access"]);
    expect(result.pending).toEqual([]);
  });

  it("correctly separates executed and pending migrations", () => {
    const files = [
      "20261014_230157_phase1_roles_access",
      "20261015_021957_phase2_videos_categories",
      "20261110_183000_add_navigation_global",
    ];
    const dbRows: MigrationRow[] = [
      { id: 1, name: "20261014_230157_phase1_roles_access", batch: 1 },
    ];

    const result = classifyMigrationState(files, dbRows);

    expect(result.hasDevMarker).toBe(false);
    expect(result.executed).toEqual(["20261014_230157_phase1_roles_access"]);
    expect(result.pending).toEqual([
      "20261015_021957_phase2_videos_categories",
      "20261110_183000_add_navigation_global",
    ]);
  });

  it("handles empty database rows with all files pending", () => {
    const files = [
      "20261014_230157_phase1_roles_access",
      "20261015_021957_phase2_videos_categories",
    ];
    const dbRows: MigrationRow[] = [];

    const result = classifyMigrationState(files, dbRows);

    expect(result.hasDevMarker).toBe(false);
    expect(result.executed).toEqual([]);
    expect(result.pending).toEqual([
      "20261014_230157_phase1_roles_access",
      "20261015_021957_phase2_videos_categories",
    ]);
  });

  it("identifies unknown migrations in database not found in local files", () => {
    const files = ["20261014_230157_phase1_roles_access"];
    const dbRows: MigrationRow[] = [
      { id: 1, name: "20261014_230157_phase1_roles_access", batch: 1 },
      { id: 2, name: "20250101_000000_legacy_migration", batch: 1 },
    ];

    const result = classifyMigrationState(files, dbRows);

    expect(result.executed).toEqual(["20261014_230157_phase1_roles_access"]);
    expect(result.unknownInDb).toEqual(["20250101_000000_legacy_migration"]);
  });

  it("normalizes filenames ending with .ts and filters out index.ts", () => {
    const files = [
      "20261014_230157_phase1_roles_access.ts",
      "20261015_021957_phase2_videos_categories.ts",
      "index.ts",
    ];
    const dbRows: MigrationRow[] = [
      { id: 1, name: "20261014_230157_phase1_roles_access", batch: 1 },
    ];

    const result = classifyMigrationState(files, dbRows);

    expect(result.executed).toEqual(["20261014_230157_phase1_roles_access"]);
    expect(result.pending).toEqual(["20261015_021957_phase2_videos_categories"]);
    expect(result.pending).not.toContain("index");
  });
});

describe("formatReport", () => {
  it("formats report without dev marker", () => {
    const classification = {
      hasDevMarker: false,
      devMarkerRows: [],
      executed: ["migration_1"],
      pending: ["migration_2"],
      unknownInDb: [],
    };

    const report = formatReport(classification, true, 2);

    expect(report).toContain("PAYLOAD MIGRATION STATE CHECK");
    expect(report).toContain("Dev-mode marker check: PASSED");
    expect(report).toContain("[✓] migration_1");
    expect(report).toContain("[ ] migration_2");
    expect(report).not.toContain("DEV-MODE MARKER DETECTED");
  });

  it("formats report with dev marker", () => {
    const classification = {
      hasDevMarker: true,
      devMarkerRows: [{ id: 1, name: "dev", batch: -1 }],
      executed: ["migration_1"],
      pending: [],
      unknownInDb: [],
    };

    const report = formatReport(classification, true, 1);

    expect(report).toContain("DEV-MODE MARKER DETECTED (batch = -1)");
    expect(report).toContain('name: "dev", batch: -1');
    expect(report).toContain("Action required:");
  });
});

describe("getMigrationFilesFromDir", () => {
  it("returns empty array for non-existent directory", () => {
    expect(getMigrationFilesFromDir("/non/existent/path")).toEqual([]);
  });

  it("reads actual migrations directory and excludes index.ts", () => {
    const files = getMigrationFilesFromDir("migrations");
    expect(files.length).toBeGreaterThan(0);
    expect(files.every((f) => f.endsWith(".ts"))).toBe(true);
    expect(files).not.toContain("index.ts");
    expect(files).toContain("20261014_230157_phase1_roles_access.ts");
  });
});

