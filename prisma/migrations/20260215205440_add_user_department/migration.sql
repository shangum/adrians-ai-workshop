-- AlterTable
ALTER TABLE "User" ADD COLUMN     "lineOfServiceId" TEXT;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_lineOfServiceId_fkey" FOREIGN KEY ("lineOfServiceId") REFERENCES "LineOfService"("id") ON DELETE SET NULL ON UPDATE CASCADE;
