"use server";

import { z } from "zod";
import {
  buildPrintableCredentialsPayload,
  commitImportChunk,
  MAX_CHUNK_SIZE,
  validateImport,
  type CommitImportChunkResult,
  type ValidateImportResult,
} from "@terralearn/lms";
import { requireLmsActor } from "./auth-helper";
import { toActionError, validationError, type ActionResult } from "./types";

const validateImportSchema = z.object({
  csv: z.string().min(1, "CSV content is required.").max(512_000, "CSV file is too large."),
});

const importRowSchema = z.object({
  rowIndex: z.number().int().min(1),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  className: z.string().trim().min(1).max(120),
  password: z.string().min(1).max(128).optional(),
});

const commitChunkSchema = z.object({
  importKey: z.string().trim().min(1, "importKey is required.").max(120),
  rows: z.array(importRowSchema).min(1).max(MAX_CHUNK_SIZE),
  createMissingClasses: z.boolean().optional(),
  guardianConsent: z.literal(true, { message: "Confirm that a parent or guardian has agreed." }),
});

const printableCredentialsSchema = z.object({
  items: z
    .array(
      z.object({
        displayName: z.string().trim().min(1),
        learnerCode: z.string().trim().min(1),
        temporaryPassword: z.string().min(1),
        className: z.string().trim().nullable().optional(),
      }),
    )
    .max(500),
});

export async function validateImportAction(
  input: z.input<typeof validateImportSchema>,
): Promise<ActionResult<ValidateImportResult>> {
  const parsed = validateImportSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid CSV input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await validateImport({ actor, csv: parsed.data.csv });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function commitImportChunkAction(
  input: z.input<typeof commitChunkSchema>,
): Promise<ActionResult<CommitImportChunkResult>> {
  const parsed = commitChunkSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid import chunk.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await commitImportChunk({
      actor,
      rows: parsed.data.rows,
      importKey: parsed.data.importKey,
      guardianConsent: parsed.data.guardianConsent,
      createMissingClasses: parsed.data.createMissingClasses,
    });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function buildPrintableCredentialsAction(
  input: z.input<typeof printableCredentialsSchema>,
): Promise<ActionResult<ReturnType<typeof buildPrintableCredentialsPayload>>> {
  const parsed = printableCredentialsSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid credentials payload.");
  }

  try {
    await requireLmsActor();
    const data = buildPrintableCredentialsPayload(parsed.data.items);
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

