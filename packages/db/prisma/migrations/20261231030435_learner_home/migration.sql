-- CreateTable
CREATE TABLE "lms"."LearnerAvatar" (
    "learnerProfileId" TEXT NOT NULL,
    "character" TEXT,
    "photo" BYTEA,
    "photoType" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LearnerAvatar_pkey" PRIMARY KEY ("learnerProfileId")
);

-- CreateTable
CREATE TABLE "lms"."EpisodeProgress" (
    "id" TEXT NOT NULL,
    "learnerProfileId" TEXT NOT NULL,
    "episodeId" INTEGER NOT NULL,
    "subjectSlug" TEXT NOT NULL,
    "percent" INTEGER NOT NULL DEFAULT 0,
    "completedAt" TIMESTAMP(3),
    "lastWatchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EpisodeProgress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lms"."FavouriteEpisode" (
    "learnerProfileId" TEXT NOT NULL,
    "episodeId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FavouriteEpisode_pkey" PRIMARY KEY ("learnerProfileId","episodeId")
);

-- CreateTable
CREATE TABLE "lms"."LearningDay" (
    "learnerProfileId" TEXT NOT NULL,
    "day" DATE NOT NULL,

    CONSTRAINT "LearningDay_pkey" PRIMARY KEY ("learnerProfileId","day")
);

-- CreateTable
CREATE TABLE "lms"."ChallengeDone" (
    "learnerProfileId" TEXT NOT NULL,
    "challengeKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ChallengeDone_pkey" PRIMARY KEY ("learnerProfileId","challengeKey")
);

-- CreateIndex
CREATE INDEX "EpisodeProgress_learnerProfileId_lastWatchedAt_idx" ON "lms"."EpisodeProgress"("learnerProfileId", "lastWatchedAt");

-- CreateIndex
CREATE UNIQUE INDEX "EpisodeProgress_learnerProfileId_episodeId_key" ON "lms"."EpisodeProgress"("learnerProfileId", "episodeId");

-- AddForeignKey
ALTER TABLE "lms"."LearnerAvatar" ADD CONSTRAINT "LearnerAvatar_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "lms"."LearnerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."EpisodeProgress" ADD CONSTRAINT "EpisodeProgress_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "lms"."LearnerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."FavouriteEpisode" ADD CONSTRAINT "FavouriteEpisode_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "lms"."LearnerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."LearningDay" ADD CONSTRAINT "LearningDay_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "lms"."LearnerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lms"."ChallengeDone" ADD CONSTRAINT "ChallengeDone_learnerProfileId_fkey" FOREIGN KEY ("learnerProfileId") REFERENCES "lms"."LearnerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
