-- AlterTable
ALTER TABLE "Source" ADD COLUMN "aiConfidence" INTEGER;
ALTER TABLE "Source" ADD COLUMN "aiContentType" TEXT;
ALTER TABLE "Source" ADD COLUMN "aiManualReason" TEXT;
ALTER TABLE "Source" ADD COLUMN "aiPlatform" TEXT;
ALTER TABLE "Source" ADD COLUMN "aiPossibleModName" TEXT;
ALTER TABLE "Source" ADD COLUMN "aiRankedAt" DATETIME;
ALTER TABLE "Source" ADD COLUMN "aiReason" TEXT;
ALTER TABLE "Source" ADD COLUMN "aiTagsJson" TEXT;
