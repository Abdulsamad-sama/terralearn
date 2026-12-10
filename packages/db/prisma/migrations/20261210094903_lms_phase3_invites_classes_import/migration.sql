-- CreateEnum
CREATE TYPE "lms"."OrganizationType" AS ENUM ('SCHOOL', 'NGO');

-- AlterTable
ALTER TABLE "lms"."School" ADD COLUMN     "type" "lms"."OrganizationType" NOT NULL DEFAULT 'SCHOOL';

-- AlterTable
ALTER TABLE "lms"."Class" ADD COLUMN     "archivedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "lms"."LearnerProfile" ADD COLUMN     "importKey" TEXT,
ADD COLUMN     "importRowIndex" INTEGER;

-- CreateTable
CREATE TABLE "lms"."SchoolTeacherInvite" (
    "id" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "usedByUserId" TEXT,
    "revokedAt" TIMESTAMP(3),
    "createdByUserId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SchoolTeacherInvite_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SchoolTeacherInvite_codeHash_key" ON "lms"."SchoolTeacherInvite"("codeHash");

-- CreateIndex
CREATE INDEX "SchoolTeacherInvite_schoolId_idx" ON "lms"."SchoolTeacherInvite"("schoolId");

-- CreateIndex
CREATE UNIQUE INDEX "LearnerProfile_importKey_importRowIndex_key" ON "lms"."LearnerProfile"("importKey", "importRowIndex");

-- AddForeignKey
ALTER TABLE "lms"."SchoolTeacherInvite" ADD CONSTRAINT "SchoolTeacherInvite_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "lms"."School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."SchoolTeacherInvite" ADD CONSTRAINT "SchoolTeacherInvite_usedByUserId_fkey" FOREIGN KEY ("usedByUserId") REFERENCES "lms"."user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."SchoolTeacherInvite" ADD CONSTRAINT "SchoolTeacherInvite_createdByUserId_fkey" FOREIGN KEY ("createdByUserId") REFERENCES "lms"."user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

