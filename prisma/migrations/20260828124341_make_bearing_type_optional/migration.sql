-- DropForeignKey
ALTER TABLE "bearings" DROP CONSTRAINT "bearings_bearing_type_id_fkey";

-- AlterTable
ALTER TABLE "bearings" ALTER COLUMN "bearing_type_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "bearings" ADD CONSTRAINT "bearings_bearing_type_id_fkey" FOREIGN KEY ("bearing_type_id") REFERENCES "bearing_types"("id") ON DELETE SET NULL ON UPDATE CASCADE;
