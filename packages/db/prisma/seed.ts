import { randomBytes, scrypt } from "node:crypto";
import { prisma } from "../src/index";

function hashBetterAuthPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  return new Promise((resolve, reject) => {
    scrypt(
      password.normalize("NFKC"),
      salt,
      64,
      { N: 16384, r: 16, p: 1, maxmem: 128 * 16384 * 16 * 2 },
      (err, key) => {
        if (err) reject(err);
        else resolve(`${salt}:${key.toString("hex")}`);
      },
    );
  });
}

function assertLocalSeedAllowed() {
  if (process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production") {
    throw new Error("Refusing to run LMS dev seed in production.");
  }
  if (process.env.ALLOW_LMS_SEED !== "true") {
    throw new Error("Refusing to run LMS dev seed: set ALLOW_LMS_SEED=true on a local database branch.");
  }
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required to run the LMS dev seed.");
  }
}

async function main() {
  assertLocalSeedAllowed();

  const existingSchool = await prisma.school.findUnique({
    where: { slug: "terralearn-demo-school" },
    select: { id: true },
  });
  if (existingSchool) {
    console.log("[lms:seed] Demo school already exists; skipping.");
    return;
  }

  const adminPass = `Adm!${randomBytes(4).toString("hex")}9`;
  const teacherPass = `Tch!${randomBytes(4).toString("hex")}9`;
  const parentPass = `Prt!${randomBytes(4).toString("hex")}9`;
  const learnerPasses = [
    `Lrn!${randomBytes(4).toString("hex")}2`,
    `Lrn!${randomBytes(4).toString("hex")}3`,
    `Lrn!${randomBytes(4).toString("hex")}4`,
  ];

  const [adminHash, teacherHash, parentHash, ...learnerHashes] = await Promise.all([
    hashBetterAuthPassword(adminPass),
    hashBetterAuthPassword(teacherPass),
    hashBetterAuthPassword(parentPass),
    ...learnerPasses.map((p) => hashBetterAuthPassword(p)),
  ]);

  const learnerSpecs = [
    { code: "TL-DEMO23", name: "Adaeze Demo", hash: learnerHashes[0]! },
    { code: "TL-DEMO45", name: "Chidi Demo", hash: learnerHashes[1]! },
    { code: "TL-DEMO67", name: "Zainab Demo", hash: learnerHashes[2]! },
  ];

  await prisma.$transaction(async (tx) => {
    const school = await tx.school.create({
      data: {
        name: "TerraLearn Demo School",
        slug: "terralearn-demo-school",
        status: "ACTIVE",
      },
    });

    const schoolAdmin = await tx.user.create({
      data: {
        name: "Demo School Admin",
        email: "schooladmin@demo.terralearn.local",
        emailVerified: true,
        role: "SCHOOL_ADMIN",
      },
    });
    await tx.account.create({
      data: {
        userId: schoolAdmin.id,
        providerId: "credential",
        accountId: schoolAdmin.id,
        password: adminHash,
      },
    });
    await tx.schoolMembership.create({
      data: {
        userId: schoolAdmin.id,
        schoolId: school.id,
        role: "SCHOOL_ADMIN",
      },
    });

    const teacher = await tx.user.create({
      data: {
        name: "Demo Teacher",
        email: "teacher@demo.terralearn.local",
        emailVerified: true,
        role: "TEACHER",
      },
    });
    await tx.account.create({
      data: {
        userId: teacher.id,
        providerId: "credential",
        accountId: teacher.id,
        password: teacherHash,
      },
    });
    await tx.schoolMembership.create({
      data: {
        userId: teacher.id,
        schoolId: school.id,
        role: "TEACHER",
      },
    });

    const demoClass = await tx.class.create({
      data: {
        name: "Green Explorers 101",
        ownerTeacherId: teacher.id,
        schoolId: school.id,
      },
    });

    const learnerProfileIds: string[] = [];
    for (const spec of learnerSpecs) {
      const learnerUser = await tx.user.create({
        data: {
          name: spec.name,
          email: `${spec.code.toLowerCase()}@learners.invalid`,
          emailVerified: false,
          username: spec.code.toLowerCase(),
          displayUsername: spec.code,
          role: "LEARNER",
          mustChangePassword: true,
        },
      });
      await tx.account.create({
        data: {
          userId: learnerUser.id,
          providerId: "credential",
          accountId: learnerUser.id,
          password: spec.hash,
        },
      });
      const profile = await tx.learnerProfile.create({
        data: {
          userId: learnerUser.id,
          learnerCode: spec.code,
          displayName: spec.name,
          createdByUserId: teacher.id,
        },
      });
      await tx.learnerSchoolEnrollment.create({
        data: {
          learnerProfileId: profile.id,
          schoolId: school.id,
        },
      });
      await tx.classLearner.create({
        data: {
          classId: demoClass.id,
          learnerProfileId: profile.id,
        },
      });
      learnerProfileIds.push(profile.id);
    }

    const parent = await tx.user.create({
      data: {
        name: "Demo Parent",
        email: "parent@demo.terralearn.local",
        emailVerified: true,
        role: "PARENT",
      },
    });
    await tx.account.create({
      data: {
        userId: parent.id,
        providerId: "credential",
        accountId: parent.id,
        password: parentHash,
      },
    });
    await tx.parentLink.create({
      data: {
        parentUserId: parent.id,
        learnerProfileId: learnerProfileIds[0]!,
        status: "APPROVED",
        method: "REQUEST",
        decidedByUserId: teacher.id,
        decidedAt: new Date(),
      },
    });
  });

  console.log("\n=== TerraLearn LMS Dev Seed Credentials (printed once) ===");
  console.log(`School:       TerraLearn Demo School (terralearn-demo-school)`);
  console.log(`Class:        Green Explorers 101`);
  console.log(`School Admin: schooladmin@demo.terralearn.local / ${adminPass}`);
  console.log(`Teacher:      teacher@demo.terralearn.local / ${teacherPass}`);
  console.log(`Parent:       parent@demo.terralearn.local / ${parentPass} (approved link to ${learnerSpecs[0]!.code})`);
  learnerSpecs.forEach((spec, idx) => {
    console.log(`Learner ${idx + 1}:    ${spec.code} / ${learnerPasses[idx]}`);
  });
  console.log("============================================================\n");
}

main()
  .catch((err) => {
    console.error("[lms:seed] Failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

