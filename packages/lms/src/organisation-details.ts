import { prisma } from "@terralearn/db";
import { can, type LmsActor } from "@terralearn/auth";
import {
  NIGERIAN_STATES,
  ORG_GOALS,
  ORG_KINDS,
  ORG_REACH,
  SCHOOL_LEVELS,
  SCHOOL_SIZES,
} from "./signup-options";

export interface OrganisationDetailsInput {
  levels?: readonly string[];
  sizeBand?: string | null;
  orgKind?: string | null;
  states?: readonly string[];
  goals?: readonly string[];
  reachBand?: string | null;
}

function pickAll(values: readonly string[] | undefined, allowed: readonly string[]) {
  if (values === undefined) return undefined;
  const set = new Set(allowed);
  return Array.from(new Set(values)).filter((v) => set.has(v));
}

function pickOne(value: string | null | undefined, allowed: readonly string[]) {
  if (value === undefined) return undefined;
  if (value === null) return null;
  if (!allowed.includes(value)) throw new Error(`"${value}" is not a valid choice.`);
  return value;
}

/** Keeps only known choices; fields left undefined are not changed. */
export function cleanOrganisationDetails(input: OrganisationDetailsInput) {
  return {
    levels: pickAll(input.levels, SCHOOL_LEVELS),
    sizeBand: pickOne(input.sizeBand, SCHOOL_SIZES),
    orgKind: pickOne(input.orgKind, ORG_KINDS),
    states: pickAll(input.states, NIGERIAN_STATES),
    goals: pickAll(input.goals, ORG_GOALS),
    reachBand: pickOne(input.reachBand, ORG_REACH),
  };
}

/** The school or organisation admin saves the details asked during onboarding. */
export async function saveOrganisationDetails(args: {
  actor: LmsActor;
  details: OrganisationDetailsInput;
}) {
  const schoolId = args.actor.schoolMembership?.schoolId;
  if (!schoolId || !can(args.actor, "update", { type: "school", schoolId })) {
    throw new Error("Forbidden: only the organisation's administrator can change these details.");
  }
  const data = cleanOrganisationDetails(args.details);
  return prisma.school.update({
    where: { id: schoolId },
    data,
    select: { id: true, levels: true, sizeBand: true, orgKind: true, states: true, goals: true, reachBand: true },
  });
}

export interface OrganisationOverview {
  id: string;
  name: string;
  type: "SCHOOL" | "NGO";
  states: string[];
  learnerCount: number;
  teacherCount: number;
  classes: { id: string; name: string; learnerCount: number }[];
}

/**
 * What the dashboard shows a school or organisation member: the organisation,
 * its classes (or centres) with learner counts, and how many teachers it has.
 * Returns null when the actor belongs to no organisation.
 */
export async function getOrganisationOverview(actor: LmsActor): Promise<OrganisationOverview | null> {
  const schoolId = actor.schoolMembership?.schoolId;
  if (!schoolId) return null;
  const isAdmin = can(actor, "read", { type: "school", schoolId });

  const school = await prisma.school.findUnique({
    where: { id: schoolId },
    select: {
      id: true,
      name: true,
      type: true,
      states: true,
      classes: {
        where: { archivedAt: null, ...(isAdmin ? {} : { ownerTeacherId: actor.id }) },
        orderBy: { name: "asc" },
        select: {
          id: true,
          name: true,
          _count: { select: { learners: { where: { leftAt: null } } } },
        },
      },
      _count: {
        select: {
          learnerEnrollments: { where: { leftAt: null } },
          memberships: { where: { role: "TEACHER" } },
        },
      },
    },
  });
  if (!school) return null;

  return {
    id: school.id,
    name: school.name,
    type: school.type,
    states: school.states,
    learnerCount: school._count.learnerEnrollments,
    teacherCount: school._count.memberships,
    classes: school.classes.map((c) => ({ id: c.id, name: c.name, learnerCount: c._count.learners })),
  };
}

/** Classes an independent teacher (no organisation) owns, with learner counts. */
export async function listOwnClassesWithCounts(actor: LmsActor) {
  if (actor.role !== "TEACHER") return [];
  const classes = await prisma.class.findMany({
    where: { ownerTeacherId: actor.id, archivedAt: null },
    orderBy: { name: "asc" },
    select: { id: true, name: true, _count: { select: { learners: { where: { leftAt: null } } } } },
  });
  return classes.map((c) => ({ id: c.id, name: c.name, learnerCount: c._count.learners }));
}
