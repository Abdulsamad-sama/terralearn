"use server";

import { z } from "zod";
import { prisma } from "@terralearn/db";
import { hashInviteCode, onboardUser } from "@terralearn/auth";
import {
  addChildForParent,
  createSchoolTeacherInvite,
  isTeacherInviteRedeemable,
  loadLmsActor,
  redeemSchoolTeacherInvite,
  saveOrganisationDetails,
  setChildrenInterests,
  CLASS_LEVELS,
  INTERESTS,
  MAX_CHILDREN_AT_SIGN_UP,
  NIGERIAN_STATES,
  ORG_GOALS,
  ORG_KINDS,
  ORG_REACH,
  SCHOOL_LEVELS,
  SCHOOL_SIZES,
  type AddedChild,
} from "@terralearn/lms";
import { getSession } from "../session";
import { requireLmsActor, UnauthenticatedError } from "./auth-helper";
import { toActionError, validationError, type ActionResult } from "./types";

const name = z.string().trim().min(2, "Please enter a name.").max(120);

const completeSignUpSchema = z
  .object({
    accountType: z.enum(["parent", "school", "org"]),
    schoolRole: z.enum(["admin", "teacher", "independent"]).optional(),
    organisationName: z.string().trim().max(120).optional(),
    jobTitle: z.string().trim().max(80).optional(),
    inviteCode: z.string().trim().max(64).optional(),
  })
  .superRefine((v, ctx) => {
    const need = (ok: boolean, path: string, message: string) => {
      if (!ok) ctx.addIssue({ code: "custom", path: [path], message });
    };
    if (v.accountType === "school") {
      need(Boolean(v.schoolRole), "schoolRole", "Choose your role at the school.");
      if (v.schoolRole === "admin") need((v.organisationName ?? "").length >= 2, "organisationName", "Enter your school's name.");
      if (v.schoolRole === "teacher") need(Boolean(v.inviteCode), "inviteCode", "Enter the invite code your school sent you.");
    }
    if (v.accountType === "org") {
      need((v.organisationName ?? "").length >= 2, "organisationName", "Enter your organisation's name.");
      need((v.jobTitle ?? "").length >= 2, "jobTitle", "Enter your role in the organisation.");
    }
  });

async function requireUserId(): Promise<string> {
  const session = await getSession();
  const id = session?.user?.id;
  if (!id) throw new UnauthenticatedError();
  return id;
}

async function assertInviteUsable(code: string) {
  const invite = await prisma.schoolTeacherInvite.findUnique({ where: { codeHash: hashInviteCode(code) } });
  if (!isTeacherInviteRedeemable(invite)) {
    throw new Error("That invite code is invalid or expired. Ask your school for a new one.");
  }
}

/**
 * Second half of sign-up: gives a freshly created account its role (and, for
 * schools and organisations, creates the organisation).
 */
export async function completeSignUpAction(
  input: z.input<typeof completeSignUpSchema>,
): Promise<ActionResult<{ next: string }>> {
  const parsed = completeSignUpSchema.safeParse(input);
  if (!parsed.success) return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  const v = parsed.data;

  try {
    const userId = await requireUserId();
    if (v.accountType === "parent") {
      await onboardUser({ userId, role: "PARENT" });
    } else if (v.accountType === "org") {
      await onboardUser({
        userId,
        role: "SCHOOL_ADMIN",
        organizationName: v.organisationName,
        organizationType: "NGO",
        jobTitle: v.jobTitle,
      });
    } else if (v.schoolRole === "admin") {
      await onboardUser({
        userId,
        role: "SCHOOL_ADMIN",
        schoolName: v.organisationName,
        organizationType: "SCHOOL",
        jobTitle: v.jobTitle || "Owner or administrator",
      });
    } else {
      if (v.schoolRole === "teacher") await assertInviteUsable(v.inviteCode ?? "");
      await onboardUser({ userId, role: "TEACHER" });
      if (v.schoolRole === "teacher") {
        const actor = await loadLmsActor(userId);
        if (!actor) throw new UnauthenticatedError();
        await redeemSchoolTeacherInvite({ actor, code: v.inviteCode ?? "" });
      }
      return { ok: true, data: { next: "/dashboard" } };
    }
    return { ok: true, data: { next: "/welcome" } };
  } catch (err) {
    return toActionError(err);
  }
}

const addChildrenSchema = z.object({
  children: z
    .array(z.object({ displayName: name, classLevel: z.enum(CLASS_LEVELS) }))
    .min(1, "Add at least one child.")
    .max(MAX_CHILDREN_AT_SIGN_UP),
  guardianConsent: z.literal(true, { message: "Confirm that a parent or guardian has agreed." }),
});

/** A parent adds one or more children; returns each child's log-in details once. */
export async function addChildrenAction(
  input: z.input<typeof addChildrenSchema>,
): Promise<ActionResult<AddedChild[]>> {
  const parsed = addChildrenSchema.safeParse(input);
  if (!parsed.success) return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  try {
    const added: AddedChild[] = [];
    for (const child of parsed.data.children) {
      added.push(await addChildForParent({ actor: await requireLmsActor(), ...child, guardianConsent: parsed.data.guardianConsent }));
    }
    return { ok: true, data: added };
  } catch (err) {
    return toActionError(err);
  }
}

const interestsSchema = z.object({
  interests: z.array(z.enum(INTERESTS.map((i) => i.value) as [string, ...string[]])).max(INTERESTS.length),
});

export async function setInterestsAction(
  input: z.input<typeof interestsSchema>,
): Promise<ActionResult<{ updated: number }>> {
  const parsed = interestsSchema.safeParse(input);
  if (!parsed.success) return validationError("Choose from the subjects shown.");
  try {
    const data = await setChildrenInterests({ actor: await requireLmsActor(), interests: parsed.data.interests });
    return { ok: true, data };
  } catch (err) {
    return toActionError(err);
  }
}

const detailsSchema = z.object({
  levels: z.array(z.enum(SCHOOL_LEVELS)).optional(),
  sizeBand: z.enum(SCHOOL_SIZES).nullable().optional(),
  orgKind: z.enum(ORG_KINDS).nullable().optional(),
  states: z.array(z.enum(NIGERIAN_STATES)).optional(),
  goals: z.array(z.enum(ORG_GOALS)).optional(),
  reachBand: z.enum(ORG_REACH).nullable().optional(),
});

export async function saveOrganisationDetailsAction(
  input: z.input<typeof detailsSchema>,
): Promise<ActionResult<{ saved: true }>> {
  const parsed = detailsSchema.safeParse(input);
  if (!parsed.success) return validationError("Choose from the options shown.");
  try {
    await saveOrganisationDetails({ actor: await requireLmsActor(), details: parsed.data });
    return { ok: true, data: { saved: true } };
  } catch (err) {
    return toActionError(err);
  }
}

const MAX_INVITES_AT_ONCE = 100;
const inviteTeachersSchema = z.object({
  emails: z
    .array(z.email("One of the addresses is not a valid email."))
    .min(1, "Add at least one email address.")
    .max(MAX_INVITES_AT_ONCE, `You can invite up to ${MAX_INVITES_AT_ONCE} teachers at a time.`),
});

export interface TeacherInviteLink {
  email: string;
  code: string;
  joinUrl: string;
}

/**
 * Creates one single-use invite code per teacher. Emails are not sent yet (no
 * mail provider is set up), so the links come back to show and copy.
 */
export async function inviteTeachersAction(
  input: z.input<typeof inviteTeachersSchema>,
): Promise<ActionResult<TeacherInviteLink[]>> {
  const parsed = inviteTeachersSchema.safeParse(input);
  if (!parsed.success) return validationError(parsed.error.issues[0]?.message ?? "Invalid input.");
  try {
    const actor = await requireLmsActor();
    const schoolId = actor.schoolMembership?.schoolId;
    if (!schoolId) throw new Error("Forbidden: you are not part of a school or organisation.");
    const base = (process.env.BETTER_AUTH_URL ?? "http://localhost:3001").replace(/\/$/, "");
    const links: TeacherInviteLink[] = [];
    for (const email of Array.from(new Set(parsed.data.emails.map((e) => e.toLowerCase())))) {
      const invite = await createSchoolTeacherInvite({ actor, schoolId, expiresInHours: 336 });
      links.push({ email, code: invite.code, joinUrl: `${base}/join?code=${encodeURIComponent(invite.code)}` });
    }
    return { ok: true, data: links };
  } catch (err) {
    return toActionError(err);
  }
}

const joinSchema = z.object({ code: z.string().trim().min(4).max(64) });

/** A teacher who already has an account joins a school with an invite code. */
export async function joinSchoolAction(input: z.input<typeof joinSchema>): Promise<ActionResult<{ joined: true }>> {
  const parsed = joinSchema.safeParse(input);
  if (!parsed.success) return validationError("Enter the invite code your school sent you.");
  try {
    await redeemSchoolTeacherInvite({ actor: await requireLmsActor(), code: parsed.data.code });
    return { ok: true, data: { joined: true } };
  } catch (err) {
    return toActionError(err);
  }
}
