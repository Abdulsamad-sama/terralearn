-- CreateTable
CREATE TABLE "lms"."QuizScore" (
    "learnerProfileId" TEXT NOT NULL,
    "quizKey" TEXT NOT NULL,
    "best" INTEGER NOT NULL,
    "total" INTEGER NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 1,
    "lastTakenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QuizScore_pkey" PRIMARY KEY ("learnerProfileId","quizKey")
);

-- AddForeignKey
ALTER TABLE "lms"."QuizScore" ADD CONSTRAINT "QuizScore_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "lms"."LearnerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
