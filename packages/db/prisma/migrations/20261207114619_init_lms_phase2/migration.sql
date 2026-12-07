-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "lms";

-- CreateEnum
CREATE TYPE "lms"."LmsRole" AS ENUM ('UNASSIGNED', 'LEARNER', 'PARENT', 'TEACHER', 'SCHOOL_ADMIN', 'PLATFORM_ADMIN');

-- CreateEnum
CREATE TYPE "lms"."SchoolStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'TRIAL', 'CANCELLED');

-- CreateEnum
CREATE TYPE "lms"."SchoolMembershipRole" AS ENUM ('TEACHER', 'SCHOOL_ADMIN');

-- CreateEnum
CREATE TYPE "lms"."ParentLinkStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'REVOKED');

-- CreateEnum
CREATE TYPE "lms"."ParentLinkMethod" AS ENUM ('REQUEST', 'INVITE_CODE');

-- CreateTable
CREATE TABLE "lms"."user" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "username" TEXT,
    "displayUsername" TEXT,
    "role" "lms"."LmsRole" NOT NULL DEFAULT 'UNASSIGNED',
    "mustChangePassword" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lms"."session" (
    "id" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,

    CONSTRAINT "session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lms"."account" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lms"."verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lms"."rateLimit" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "lastRequest" BIGINT NOT NULL,

    CONSTRAINT "rateLimit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lms"."School" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "status" "lms"."SchoolStatus" NOT NULL DEFAULT 'ACTIVE',
    "planEndsAt" TIMESTAMP(3),
    "autoRenew" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "School_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lms"."SchoolMembership" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "role" "lms"."SchoolMembershipRole" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SchoolMembership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lms"."Class" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "ownerTeacherId" TEXT NOT NULL,
    "schoolId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Class_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lms"."LearnerProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "learnerCode" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "createdByUserId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LearnerProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lms"."LearnerSchoolEnrollment" (
    "id" TEXT NOT NULL,
    "learnerProfileId" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "leftAt" TIMESTAMP(3),

    CONSTRAINT "LearnerSchoolEnrollment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lms"."ClassLearner" (
    "id" TEXT NOT NULL,
    "classId" TEXT NOT NULL,
    "learnerProfileId" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "leftAt" TIMESTAMP(3),

    CONSTRAINT "ClassLearner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lms"."ParentLink" (
    "id" TEXT NOT NULL,
    "parentUserId" TEXT NOT NULL,
    "learnerProfileId" TEXT NOT NULL,
    "status" "lms"."ParentLinkStatus" NOT NULL DEFAULT 'PENDING',
    "method" "lms"."ParentLinkMethod" NOT NULL,
    "decidedByUserId" TEXT,
    "decidedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ParentLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lms"."ParentInviteCode" (
    "id" TEXT NOT NULL,
    "learnerProfileId" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "usedByParentId" TEXT,
    "revokedAt" TIMESTAMP(3),
    "createdByUserId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ParentInviteCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lms"."LmsAuditLog" (
    "id" TEXT NOT NULL,
    "actorUserId" TEXT,
    "action" TEXT NOT NULL,
    "targetType" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LmsAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "lms"."user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "user_username_key" ON "lms"."user"("username");

-- CreateIndex
CREATE UNIQUE INDEX "session_token_key" ON "lms"."session"("token");

-- CreateIndex
CREATE INDEX "session_userId_idx" ON "lms"."session"("userId");

-- CreateIndex
CREATE INDEX "account_userId_idx" ON "lms"."account"("userId");

-- CreateIndex
CREATE INDEX "verification_identifier_idx" ON "lms"."verification"("identifier");

-- CreateIndex
CREATE UNIQUE INDEX "rateLimit_key_key" ON "lms"."rateLimit"("key");

-- CreateIndex
CREATE UNIQUE INDEX "School_slug_key" ON "lms"."School"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "SchoolMembership_userId_key" ON "lms"."SchoolMembership"("userId");

-- CreateIndex
CREATE INDEX "SchoolMembership_schoolId_idx" ON "lms"."SchoolMembership"("schoolId");

-- CreateIndex
CREATE INDEX "Class_ownerTeacherId_idx" ON "lms"."Class"("ownerTeacherId");

-- CreateIndex
CREATE INDEX "Class_schoolId_idx" ON "lms"."Class"("schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "LearnerProfile_userId_key" ON "lms"."LearnerProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "LearnerProfile_learnerCode_key" ON "lms"."LearnerProfile"("learnerCode");

-- CreateIndex
CREATE INDEX "LearnerProfile_createdByUserId_idx" ON "lms"."LearnerProfile"("createdByUserId");

-- CreateIndex
CREATE INDEX "LearnerSchoolEnrollment_learnerProfileId_idx" ON "lms"."LearnerSchoolEnrollment"("learnerProfileId");

-- CreateIndex
CREATE INDEX "LearnerSchoolEnrollment_schoolId_idx" ON "lms"."LearnerSchoolEnrollment"("schoolId");

-- CreateIndex
CREATE INDEX "ClassLearner_classId_idx" ON "lms"."ClassLearner"("classId");

-- CreateIndex
CREATE INDEX "ClassLearner_learnerProfileId_idx" ON "lms"."ClassLearner"("learnerProfileId");

-- CreateIndex
CREATE INDEX "ParentLink_learnerProfileId_idx" ON "lms"."ParentLink"("learnerProfileId");

-- CreateIndex
CREATE UNIQUE INDEX "ParentLink_parentUserId_learnerProfileId_key" ON "lms"."ParentLink"("parentUserId", "learnerProfileId");

-- CreateIndex
CREATE UNIQUE INDEX "ParentInviteCode_codeHash_key" ON "lms"."ParentInviteCode"("codeHash");

-- CreateIndex
CREATE INDEX "ParentInviteCode_learnerProfileId_idx" ON "lms"."ParentInviteCode"("learnerProfileId");

-- CreateIndex
CREATE INDEX "LmsAuditLog_actorUserId_idx" ON "lms"."LmsAuditLog"("actorUserId");

-- CreateIndex
CREATE INDEX "LmsAuditLog_targetType_targetId_idx" ON "lms"."LmsAuditLog"("targetType", "targetId");

-- AddForeignKey
ALTER TABLE "lms"."session" ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "lms"."user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."account" ADD CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "lms"."user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."SchoolMembership" ADD CONSTRAINT "SchoolMembership_userId_fkey" FOREIGN KEY ("userId") REFERENCES "lms"."user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."SchoolMembership" ADD CONSTRAINT "SchoolMembership_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "lms"."School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."Class" ADD CONSTRAINT "Class_ownerTeacherId_fkey" FOREIGN KEY ("ownerTeacherId") REFERENCES "lms"."user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."Class" ADD CONSTRAINT "Class_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "lms"."School"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."LearnerProfile" ADD CONSTRAINT "LearnerProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "lms"."user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."LearnerProfile" ADD CONSTRAINT "LearnerProfile_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "lms"."user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."LearnerSchoolEnrollment" ADD CONSTRAINT "LearnerSchoolEnrollment_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "lms"."LearnerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."LearnerSchoolEnrollment" ADD CONSTRAINT "LearnerSchoolEnrollment_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "lms"."School"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."ClassLearner" ADD CONSTRAINT "ClassLearner_classId_fkey" FOREIGN KEY ("classId") REFERENCES "lms"."Class"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."ClassLearner" ADD CONSTRAINT "ClassLearner_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "lms"."LearnerProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."ParentLink" ADD CONSTRAINT "ParentLink_parentUserId_fkey" FOREIGN KEY ("parentUserId") REFERENCES "lms"."user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."ParentLink" ADD CONSTRAINT "ParentLink_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "lms"."LearnerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."ParentLink" ADD CONSTRAINT "ParentLink_decidedByUserId_fkey" FOREIGN KEY ("decidedByUserId") REFERENCES "lms"."user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."ParentInviteCode" ADD CONSTRAINT "ParentInviteCode_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "lms"."LearnerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."ParentInviteCode" ADD CONSTRAINT "ParentInviteCode_usedByParentId_fkey" FOREIGN KEY ("usedByParentId") REFERENCES "lms"."user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."ParentInviteCode" ADD CONSTRAINT "ParentInviteCode_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "lms"."user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."LmsAuditLog" ADD CONSTRAINT "LmsAuditLog_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "lms"."user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
