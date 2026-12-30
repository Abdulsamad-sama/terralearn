import { describe, expect, it } from "vitest";
import { prisma } from "@terralearn/db";
import { onboardUser } from "@terralearn/auth";
import { loadLmsActor } from "../actor";
import { addChildForParent, listParentChildren, setChildrenInterests } from "../family";
import { getOrganisationOverview, saveOrganisationDetails } from "../organisation-details";
import { commitImportChunk, validateImport } from "../bulk-import";

const shouldRunIntegration = process.env.LMS_INTEGRATION_TESTS === "true";

async function newUser(label: string) {
  const stamp = `${label}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return prisma.user.create({ data: { name: `Test ${label}`, email: `${stamp}@example.test` } });
}

async function actorFor(userId: string) {
  const actor = await loadLmsActor(userId);
  if (!actor) throw new Error("actor missing");
  return actor;
}

describe.skipIf(!shouldRunIntegration)("sign-up flow against the database", () => {
  it("lets a parent add a child, pick subjects and see the child", async () => {
    const parent = await newUser("parent");
    await onboardUser({ userId: parent.id, role: "PARENT" });

    const child = await addChildForParent({
      actor: await actorFor(parent.id),
      displayName: "Ada Obi", guardianConsent: true,
      classLevel: "Primary 3",
    });
    expect(child.learnerCode).toMatch(/^TL-/);
    expect(child.temporaryPassword.length).toBeGreaterThanOrEqual(10);

    await setChildrenInterests({ actor: await actorFor(parent.id), interests: ["Science", "Arts", "Nope"] });
    const children = await listParentChildren(await actorFor(parent.id));
    expect(children).toEqual([
      expect.objectContaining({ displayName: "Ada Obi", classLevel: "Primary 3", interests: ["Science", "Arts"] }),
    ]);
  });

  it("refuses to add a child for a non-parent", async () => {
    const teacher = await newUser("teacher");
    await onboardUser({ userId: teacher.id, role: "TEACHER" });
    await expect(
      addChildForParent({ actor: await actorFor(teacher.id), displayName: "X", guardianConsent: true, classLevel: "JSS 1" }),
    ).rejects.toThrow(/only parent/);
  });

  it("sets up an organisation, saves its states and imports learners", async () => {
    const admin = await newUser("org");
    await onboardUser({
      userId: admin.id,
      role: "SCHOOL_ADMIN",
      organizationName: "Green Futures",
      organizationType: "NGO",
      jobTitle: "Programme lead",
    });
    const membership = await prisma.schoolMembership.findUnique({ where: { userId: admin.id } });
    expect(membership?.jobTitle).toBe("Programme lead");

    const saved = await saveOrganisationDetails({
      actor: await actorFor(admin.id),
      details: { orgKind: "NGO or charity", states: ["Kano", "Lagos"], goals: ["Girls in STEM"] },
    });
    expect(saved.states).toEqual(["Kano", "Lagos"]);

    const csv = "First name,Surname,Centre\nAda,Obi,Kano centre\nMusa,Bello,Lagos centre\n";
    const checked = await validateImport({ actor: await actorFor(admin.id), csv });
    expect(checked.errors).toEqual([]);
    const committed = await commitImportChunk({
      actor: await actorFor(admin.id),
      rows: checked.rows,
      importKey: `test-${Date.now()}`,
      guardianConsent: true,
      createMissingClasses: true,
    });
    expect(committed.createdCount).toBe(2);

    const overview = await getOrganisationOverview(await actorFor(admin.id));
    expect(overview).toMatchObject({ name: "Green Futures", type: "NGO", learnerCount: 2 });
    expect(overview?.classes.map((c) => c.name)).toEqual(["Kano centre", "Lagos centre"]);
  });
});
