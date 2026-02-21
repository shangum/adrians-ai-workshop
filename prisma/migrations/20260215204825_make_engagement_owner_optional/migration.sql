-- DropForeignKey
ALTER TABLE "Engagement" DROP CONSTRAINT "Engagement_ownerId_fkey";

-- AlterTable
ALTER TABLE "Engagement" ALTER COLUMN "ownerId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Engagement" ADD CONSTRAINT "Engagement_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
