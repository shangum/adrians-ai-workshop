/*
  Warnings:

  - You are about to drop the column `search_vector` on the `Client` table. All the data in the column will be lost.
  - You are about to drop the column `search_vector` on the `Note` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Client_search_vector_idx";

-- DropIndex
DROP INDEX "Note_search_vector_idx";

-- AlterTable
ALTER TABLE "Client" DROP COLUMN "search_vector";

-- AlterTable
ALTER TABLE "Note" DROP COLUMN "search_vector";
