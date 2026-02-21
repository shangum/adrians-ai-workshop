/*
  Warnings:

  - Added the required column `ownerId` to the `Engagement` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Engagement" ADD COLUMN     "ownerId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "Engagement" ADD CONSTRAINT "Engagement_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
