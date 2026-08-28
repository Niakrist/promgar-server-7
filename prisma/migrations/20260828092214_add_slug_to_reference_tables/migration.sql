/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `load_types` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[slug]` on the table `rolling_elements` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[slug]` on the table `row_types` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `load_types` table without a default value. This is not possible if the table is not empty.
  - Added the required column `slug` to the `rolling_elements` table without a default value. This is not possible if the table is not empty.
  - Added the required column `slug` to the `row_types` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "load_types" ADD COLUMN     "slug" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "rolling_elements" ADD COLUMN     "slug" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "row_types" ADD COLUMN     "slug" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "load_types_slug_key" ON "load_types"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "rolling_elements_slug_key" ON "rolling_elements"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "row_types_slug_key" ON "row_types"("slug");
