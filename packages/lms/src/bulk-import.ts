import { prisma } from "@terralearn/db";
import { can, type LmsActor } from "@terralearn/auth";
import { createClass, listClasses } from "./classes";
import { addLearner, assertGuardianConsent, validateSchoolSetPassword } from "./learner-management";

import { MAX_CHUNK_SIZE, MAX_IMPORT_ROWS } from "./signup-options";

export { MAX_CHUNK_SIZE, MAX_IMPORT_ROWS };

export interface ParsedImportRow {
  rowIndex: number; // 1-based data row index
  firstName: string;
  lastName: string;
  className: string;
  password?: string;
}

export interface ImportIssue {
  rowIndex: number;
  field: string;
  message: string;
}

export interface ValidateImportResult {
  ok: boolean;
  totalRows: number;
  rows: ParsedImportRow[];
  errors: ImportIssue[];
  warnings: ImportIssue[];
}

export type ChunkRowResult =
  | {
      rowIndex: number;
      status: "created";
      learnerProfileId: string;
      learnerCode: string;
      displayName: string;
      className: string;
      temporaryPassword: string;
    }
  | {
      rowIndex: number;
      status: "already_created";
      learnerProfileId: string;
      learnerCode: string;
      displayName: string;
    };

export interface CommitImportChunkResult {
  importKey: string;
  processed: number;
  createdCount: number;
  alreadyCreatedCount: number;
  results: ChunkRowResult[];
}

export interface PrintableCredentialItem {
  displayName: string;
  learnerCode: string;
  temporaryPassword: string;
  className?: string | null;
}

/**
 * Column names people actually type in spreadsheets ("First name", "Surname",
 * "Centre") mapped to the import's fields, after normalizeHeader.
 */
const HEADER_ALIASES = {
  first_name: ["first_name", "firstname", "first", "given_name"],
  last_name: ["last_name", "lastname", "last", "surname", "family_name"],
  class: ["class", "class_name", "classname", "centre", "center", "group", "arm"],
  password: ["password", "starting_password"],
} as const;

/** "First Name " → "first_name"; "Class (optional)" → "class". */
export function normalizeHeader(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .trim()
    .replace(/[\s-]+/g, "_");
}

/**
 * Parses an RFC-4180 CSV string (UTF-8 with or without BOM) into rows of cells.
 * Trims each cell and skips completely blank lines.
 */
export function parseCsvMatrix(rawCsv: string): string[][] {
  const input = rawCsv.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i]!;

    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          currentField += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentField.trim());
      currentField = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && input[i + 1] === "\n") {
        i += 1;
      }
      currentRow.push(currentField.trim());
      currentField = "";
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
    } else {
      currentField += ch;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((cell) => cell.length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

/**
 * Parses a learner bulk-import CSV into structured rows.
 * Required columns: `first_name`, `last_name`, `class`. Optional: `password`.
 * Extra columns are ignored. Enforces a 500 data-row maximum.
 */
export function parseImportCsv(rawCsv: string): {
  rows: ParsedImportRow[];
  headerErrors: ImportIssue[];
} {
  const matrix = parseCsvMatrix(rawCsv);
  if (matrix.length === 0) {
    return {
      rows: [],
      headerErrors: [{ rowIndex: 0, field: "file", message: "CSV file is empty." }],
    };
  }

  const headers = matrix[0]!.map(normalizeHeader);
  const findColumn = (names: readonly string[]) => headers.findIndex((h) => names.includes(h));
  const firstIdx = findColumn(HEADER_ALIASES.first_name);
  const lastIdx = findColumn(HEADER_ALIASES.last_name);
  const classIdx = findColumn(HEADER_ALIASES.class);
  const passIdx = findColumn(HEADER_ALIASES.password);

  const headerErrors: ImportIssue[] = [];
  if (firstIdx === -1) headerErrors.push({ rowIndex: 0, field: "first_name", message: "Missing required column: first_name" });
  if (lastIdx === -1) headerErrors.push({ rowIndex: 0, field: "last_name", message: "Missing required column: last_name" });
  if (classIdx === -1) headerErrors.push({ rowIndex: 0, field: "class", message: "Missing required column: class" });

  if (headerErrors.length > 0) {
    return { rows: [], headerErrors };
  }

  const dataRows = matrix.slice(1);
  if (dataRows.length > MAX_IMPORT_ROWS) {
    return {
      rows: [],
      headerErrors: [
        {
          rowIndex: 0,
          field: "file",
          message: `CSV contains ${dataRows.length} rows; maximum allowed is ${MAX_IMPORT_ROWS}.`,
        },
      ],
    };
  }

  const rows: ParsedImportRow[] = dataRows.map((cells, idx) => ({
    rowIndex: idx + 1,
    firstName: (cells[firstIdx] ?? "").trim(),
    lastName: (cells[lastIdx] ?? "").trim(),
    className: (cells[classIdx] ?? "").trim(),
    ...(passIdx !== -1 && cells[passIdx] ? { password: cells[passIdx]!.trim() } : {}),
  }));

  return { rows, headerErrors: [] };
}

/**
 * Dry-run validation for a bulk CSV import. Writes nothing to the database.
 */
export async function validateImport(args: {
  actor: LmsActor;
  csv: string;
}): Promise<ValidateImportResult> {
  const schoolId = args.actor.schoolMembership?.schoolId ?? null;
  if (!can(args.actor, "create", { type: "learner", schoolId })) {
    throw new Error("Forbidden: you do not have permission to import learners.");
  }

  const { rows, headerErrors } = parseImportCsv(args.csv);
  if (headerErrors.length > 0) {
    return {
      ok: false,
      totalRows: 0,
      rows: [],
      errors: headerErrors,
      warnings: [],
    };
  }

  const manageableClasses = await listClasses({ actor: args.actor });
  const knownClassNames = new Set(manageableClasses.map((c) => c.name.trim().toLowerCase()));

  const errors: ImportIssue[] = [];
  const warnings: ImportIssue[] = [];
  const seenNames = new Map<string, number>();

  for (const row of rows) {
    if (!row.firstName) {
      errors.push({ rowIndex: row.rowIndex, field: "first_name", message: "First name is required." });
    }
    if (!row.lastName) {
      errors.push({ rowIndex: row.rowIndex, field: "last_name", message: "Last name is required." });
    }
    if (!row.className) {
      errors.push({ rowIndex: row.rowIndex, field: "class", message: "Class name is required." });
    } else if (!knownClassNames.has(row.className.toLowerCase())) {
      warnings.push({
        rowIndex: row.rowIndex,
        field: "class",
        message: `Class "${row.className}" does not exist yet.`,
      });
    }

    if (row.password) {
      const pwCheck = validateSchoolSetPassword(row.password);
      if (!pwCheck.valid) {
        errors.push({ rowIndex: row.rowIndex, field: "password", message: pwCheck.reason });
      }
    }

    if (row.firstName && row.lastName) {
      const fullKey = `${row.firstName.toLowerCase()} ${row.lastName.toLowerCase()}`;
      const firstRow = seenNames.get(fullKey);
      if (firstRow !== undefined) {
        warnings.push({
          rowIndex: row.rowIndex,
          field: "name",
          message: `Duplicate name "${row.firstName} ${row.lastName}" (also on row ${firstRow}).`,
        });
      } else {
        seenNames.set(fullKey, row.rowIndex);
      }
    }
  }

  return {
    ok: errors.length === 0,
    totalRows: rows.length,
    rows,
    errors,
    warnings,
  };
}

/**
 * Commits up to 25 learner rows in a single call, using (importKey, rowIndex)
 * for idempotency on retried chunks.
 */
export async function commitImportChunk(args: {
  actor: LmsActor;
  rows: ParsedImportRow[];
  importKey: string;
  guardianConsent: boolean;
  createMissingClasses?: boolean;
}): Promise<CommitImportChunkResult> {
  assertGuardianConsent(args.guardianConsent);
  const importKey = args.importKey.trim();
  if (!importKey) {
    throw new Error("importKey is required.");
  }
  if (args.rows.length > MAX_CHUNK_SIZE) {
    throw new Error(`Chunk size cannot exceed ${MAX_CHUNK_SIZE} rows.`);
  }

  const schoolId = args.actor.schoolMembership?.schoolId ?? null;
  if (!can(args.actor, "create", { type: "learner", schoolId })) {
    throw new Error("Forbidden: you do not have permission to import learners.");
  }

  const existingClasses = await listClasses({ actor: args.actor });
  const classByName = new Map(
    existingClasses.map((c) => [c.name.trim().toLowerCase(), c]),
  );

  const results: ChunkRowResult[] = [];
  let createdCount = 0;
  let alreadyCreatedCount = 0;

  for (const row of args.rows) {
    // 1. Idempotency check before creating anything
    const existing = await prisma.learnerProfile.findUnique({
      where: {
        importKey_importRowIndex: {
          importKey,
          importRowIndex: row.rowIndex,
        },
      },
      select: {
        id: true,
        learnerCode: true,
        displayName: true,
      },
    });

    if (existing) {
      alreadyCreatedCount += 1;
      results.push({
        rowIndex: row.rowIndex,
        status: "already_created",
        learnerProfileId: existing.id,
        learnerCode: existing.learnerCode,
        displayName: existing.displayName,
      });
      continue;
    }

    // 2. Resolve or optionally create target class
    const normalizedClassName = row.className.trim();
    let targetClass = classByName.get(normalizedClassName.toLowerCase());
    if (!targetClass) {
      if (!args.createMissingClasses) {
        throw new Error(`Class "${normalizedClassName}" not found (row ${row.rowIndex}).`);
      }
      targetClass = await createClass({
        actor: args.actor,
        name: normalizedClassName,
        schoolId,
      });
      classByName.set(normalizedClassName.toLowerCase(), targetClass);
    }

    const displayName = `${row.firstName.trim()} ${row.lastName.trim()}`.trim();
    const created = await addLearner({
      actor: args.actor,
      classId: targetClass.id,
      displayName,
      guardianConsent: args.guardianConsent,
      schoolSetPassword: row.password,
      importKey,
      importRowIndex: row.rowIndex,
    });

    createdCount += 1;
    results.push({
      rowIndex: row.rowIndex,
      status: "created",
      learnerProfileId: created.learnerProfileId,
      learnerCode: created.learnerCode,
      displayName: created.displayName,
      className: targetClass.name,
      temporaryPassword: created.temporaryPassword,
    });
  }

  await prisma.lmsAuditLog.create({
    data: {
      actorUserId: args.actor.id,
      action: "learner.bulk_import_chunk",
      targetType: "BulkImport",
      targetId: importKey,
      metadata: {
        processed: args.rows.length,
        createdCount,
        alreadyCreatedCount,
      },
    },
  });

  return {
    importKey,
    processed: args.rows.length,
    createdCount,
    alreadyCreatedCount,
    results,
  };
}

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Formats a printable credentials payload + downloadable CSV for a just-created batch
 * from client-supplied credentials (never persisted on the server).
 */
export function buildPrintableCredentialsPayload(items: PrintableCredentialItem[]) {
  const header = ["Display Name", "Learner Code", "Temporary Password", "Class"];
  const lines = [
    header.join(","),
    ...items.map((item) =>
      [
        escapeCsvCell(item.displayName),
        escapeCsvCell(item.learnerCode),
        escapeCsvCell(item.temporaryPassword),
        escapeCsvCell(item.className ?? ""),
      ].join(","),
    ),
  ];

  return {
    generatedAt: new Date().toISOString(),
    count: items.length,
    items,
    csv: lines.join("\r\n"),
  };
}

