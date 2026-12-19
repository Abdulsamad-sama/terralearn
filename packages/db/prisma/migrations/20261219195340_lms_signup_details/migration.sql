-- AlterEnum
ALTER TYPE "lms"."ParentLinkMethod" ADD VALUE 'PARENT_CREATED';

-- AlterTable
ALTER TABLE "lms"."LearnerProfile" ADD COLUMN     "classLevel" TEXT,
ADD COLUMN     "interests" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "lms"."School" ADD COLUMN     "goals" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "levels" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "orgKind" TEXT,
ADD COLUMN     "reachBand" TEXT,
ADD COLUMN     "sizeBand" TEXT,
ADD COLUMN     "states" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "lms"."SchoolMembership" ADD COLUMN     "jobTitle" TEXT;
