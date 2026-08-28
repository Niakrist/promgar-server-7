-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "brands" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "brands_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bearing_types" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,

    CONSTRAINT "bearing_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rolling_elements" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "rolling_elements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "row_types" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "row_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "load_types" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "load_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bearings" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT,
    "description" TEXT,
    "content" TEXT,
    "article" TEXT NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "quantity" INTEGER NOT NULL,
    "weight" DECIMAL(8,3),
    "inner_diameter" DECIMAL(8,3),
    "outer_diameter" DECIMAL(8,3),
    "width" DECIMAL(8,3),
    "brand_id" INTEGER NOT NULL,
    "bearing_type_id" INTEGER NOT NULL,
    "rolling_element_id" INTEGER NOT NULL,
    "row_type_id" INTEGER NOT NULL,
    "load_type_id" INTEGER NOT NULL,
    "specs" JSONB,
    "images" TEXT[],
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bearings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "brands_name_key" ON "brands"("name");

-- CreateIndex
CREATE UNIQUE INDEX "brands_slug_key" ON "brands"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "bearing_types_name_key" ON "bearing_types"("name");

-- CreateIndex
CREATE UNIQUE INDEX "bearing_types_slug_key" ON "bearing_types"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "rolling_elements_name_key" ON "rolling_elements"("name");

-- CreateIndex
CREATE UNIQUE INDEX "row_types_name_key" ON "row_types"("name");

-- CreateIndex
CREATE UNIQUE INDEX "load_types_name_key" ON "load_types"("name");

-- CreateIndex
CREATE UNIQUE INDEX "bearings_slug_key" ON "bearings"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "bearings_article_key" ON "bearings"("article");

-- CreateIndex
CREATE INDEX "bearings_brand_id_idx" ON "bearings"("brand_id");

-- CreateIndex
CREATE INDEX "bearings_bearing_type_id_idx" ON "bearings"("bearing_type_id");

-- CreateIndex
CREATE INDEX "bearings_rolling_element_id_idx" ON "bearings"("rolling_element_id");

-- CreateIndex
CREATE INDEX "bearings_row_type_id_idx" ON "bearings"("row_type_id");

-- CreateIndex
CREATE INDEX "bearings_load_type_id_idx" ON "bearings"("load_type_id");

-- CreateIndex
CREATE INDEX "bearings_inner_diameter_outer_diameter_width_idx" ON "bearings"("inner_diameter", "outer_diameter", "width");

-- CreateIndex
CREATE INDEX "bearings_article_idx" ON "bearings"("article");

-- CreateIndex
CREATE INDEX "bearings_slug_idx" ON "bearings"("slug");

-- AddForeignKey
ALTER TABLE "bearings" ADD CONSTRAINT "bearings_brand_id_fkey" FOREIGN KEY ("brand_id") REFERENCES "brands"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bearings" ADD CONSTRAINT "bearings_bearing_type_id_fkey" FOREIGN KEY ("bearing_type_id") REFERENCES "bearing_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bearings" ADD CONSTRAINT "bearings_rolling_element_id_fkey" FOREIGN KEY ("rolling_element_id") REFERENCES "rolling_elements"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bearings" ADD CONSTRAINT "bearings_row_type_id_fkey" FOREIGN KEY ("row_type_id") REFERENCES "row_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bearings" ADD CONSTRAINT "bearings_load_type_id_fkey" FOREIGN KEY ("load_type_id") REFERENCES "load_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
