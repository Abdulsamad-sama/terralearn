"use server";

import { z } from "zod";
import {
  addLearner,
  endLearnerOrganizationEnrollment,
  endLearnerSchoolEnrollment,
  moveLearnerBetweenClasses,
  removeLearnerFromClass,
  resetLearnerPassword,
  type AddLearnerResult,
  type ResetLearnerPasswordResult,
} from "@terralearn/lms";
import { requireLmsActor } from "./auth-helper";
import { toActionError, validationError, type ActionResult } from "./types";

const addLearnerSchema = z.object({
  classId: z.string().trim().min(1).nullable().optional(),
  displayName: z.string().trim().min(1, "Display name is required.").max(120),
  guardianConsent: z.literal(true, { message: "Confirm that a parent or guardian has agreed." }),
  schoolSetPassword: z.string().min(1).max(128).nullable().optional(),
});

const moveLearnerSchema = z.object({
  learnerProfileId: z.string().trim().min(1, "Learner profile ID is required."),
  fromClassId: z.string().trim().min(1, "Source class ID is required."),
  toClassId: z.string().trim().min(1, "Destination class ID is required."),
});

const removeLearnerSchema = z.object({
  learnerProfileId: z.string().trim().min(1, "Learner profile ID is required."),
  classId: z.string().trim().min(1, "Class ID is required."),
});

const endEnrollmentSchema = z.object({
  learnerProfileId: z.string().trim().min(1, "Learner profile ID is required."),
  schoolId: z.string().trim().min(1, "School ID is required."),
});

const endOrgEnrollmentSchema = z.object({
  learnerProfileId: z.string().trim().min(1, "Learner profile ID is required."),
  organizationId: z.string().trim().min(1, "Organization ID is required."),
});

const resetPasswordSchema = z.object({
  learnerProfileId: z.string().trim().min(1, "Learner profile ID is required."),
});

export async function addLearnerAction(
  input: z.input<typeof addLearnerSchema>,
): Promise<ActionResult<AddLearnerResult>> {
  const parsed = addLearnerSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await addLearner({ actor, ...parsed.data });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function moveLearnerBetweenClassesAction(
  input: z.input<typeof moveLearnerSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof moveLearnerBetweenClasses>>>> {
  const parsed = moveLearnerSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await moveLearnerBetweenClasses({ actor, ...parsed.data });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function removeLearnerFromClassAction(
  input: z.input<typeof removeLearnerSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof removeLearnerFromClass>>>> {
  const parsed = removeLearnerSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await removeLearnerFromClass({ actor, ...parsed.data });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function endLearnerSchoolEnrollmentAction(
  input: z.input<typeof endEnrollmentSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof endLearnerSchoolEnrollment>>>> {
  const parsed = endEnrollmentSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await endLearnerSchoolEnrollment({ actor, ...parsed.data });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function endLearnerOrganizationEnrollmentAction(
  input: z.input<typeof endOrgEnrollmentSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof endLearnerOrganizationEnrollment>>>> {
  const parsed = endOrgEnrollmentSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await endLearnerOrganizationEnrollment({
      actor,
      learnerProfileId: parsed.data.learnerProfileId,
      schoolId: parsed.data.organizationId,
    });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

export async function resetLearnerPasswordAction(
  input: z.input<typeof resetPasswordSchema>,
): Promise<ActionResult<ResetLearnerPasswordResult>> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  try {
    const actor = await requireLmsActor();
    const data = await resetLearnerPassword({ actor, ...parsed.data });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

