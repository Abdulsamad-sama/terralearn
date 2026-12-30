ALTER TABLE "lms"."LearnerProfile"
  ADD COLUMN "guardianConsentAt" TIMESTAMP(3),
  ADD COLUMN "guardianConsentByUserId" TEXT,
  ADD COLUMN "guardianConsentVersion" TEXT;
