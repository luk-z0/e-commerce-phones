-- Phone vira Product. Os celulares já cadastrados são mantidos e convertidos.
ALTER TABLE "Phone" RENAME TO "Product";
ALTER TABLE "Product" RENAME CONSTRAINT "Phone_pkey" TO "Product_pkey";
ALTER SEQUENCE "Phone_id_seq" RENAME TO "Product_id_seq";

ALTER TABLE "Product"
  ADD COLUMN "slug" TEXT,
  ADD COLUMN "oldPrice" DECIMAL(10,2),
  ADD COLUMN "images" JSONB,
  ADD COLUMN "storages" JSONB,
  ADD COLUMN "colors" JSONB,
  ADD COLUMN "specs" JSONB,
  ADD COLUMN "look" JSONB,
  ADD COLUMN "tone" TEXT NOT NULL DEFAULT 'broto',
  ADD COLUMN "stock" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "active" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "featured" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "position" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "price" TYPE DECIMAL(10,2) USING round("price"::numeric, 2),
  ALTER COLUMN "description" TYPE JSONB USING jsonb_build_object('pt', "description", 'en', '');

UPDATE "Product" SET
  "slug" = trim(both '-' from regexp_replace(lower("name"), '[^a-z0-9]+', '-', 'g')) || '-' || "id",
  "images" = CASE WHEN "image" = '' THEN '[]'::jsonb ELSE jsonb_build_array("image") END,
  "storages" = CASE WHEN "storage" = '' THEN '[]'::jsonb ELSE jsonb_build_array(jsonb_build_object('label', "storage", 'extra', 0)) END,
  "colors" = '[]'::jsonb,
  "specs" = '[]'::jsonb,
  "look" = '{"frame":"#c9d1cc","body":"#1c3b30","camera":"dual","front":"punch","screen":""}'::jsonb,
  "position" = "id";

ALTER TABLE "Product"
  ALTER COLUMN "slug" SET NOT NULL,
  ALTER COLUMN "images" SET NOT NULL,
  ALTER COLUMN "storages" SET NOT NULL,
  ALTER COLUMN "colors" SET NOT NULL,
  ALTER COLUMN "specs" SET NOT NULL,
  ALTER COLUMN "look" SET NOT NULL,
  DROP COLUMN "image",
  DROP COLUMN "storage";
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");

CREATE TYPE "Role" AS ENUM ('ADMIN', 'CUSTOMER');
CREATE TYPE "OrderStatus" AS ENUM ('NEW', 'CONFIRMED', 'SHIPPED', 'DONE', 'CANCELED');

CREATE TABLE "User" (
  "id" SERIAL NOT NULL,
  "email" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "picture" TEXT,
  "passwordHash" TEXT,
  "role" "Role" NOT NULL DEFAULT 'CUSTOMER',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

CREATE TABLE "Section" (
  "id" SERIAL NOT NULL,
  "type" TEXT NOT NULL,
  "visible" BOOLEAN NOT NULL DEFAULT true,
  "position" INTEGER NOT NULL DEFAULT 0,
  "content" JSONB NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Section_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Post" (
  "id" SERIAL NOT NULL,
  "slug" TEXT NOT NULL,
  "title" JSONB NOT NULL,
  "excerpt" JSONB NOT NULL,
  "body" JSONB NOT NULL,
  "cover" TEXT NOT NULL DEFAULT '',
  "published" BOOLEAN NOT NULL DEFAULT false,
  "publishedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Post_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Post_slug_key" ON "Post"("slug");

CREATE TABLE "Media" (
  "id" SERIAL NOT NULL,
  "file" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "alt" TEXT NOT NULL DEFAULT '',
  "mime" TEXT NOT NULL,
  "size" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Media_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Media_file_key" ON "Media"("file");

CREATE TABLE "Setting" (
  "id" INTEGER NOT NULL DEFAULT 1,
  "content" JSONB NOT NULL,
  CONSTRAINT "Setting_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Order" (
  "id" SERIAL NOT NULL,
  "code" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "note" TEXT NOT NULL DEFAULT '',
  "items" JSONB NOT NULL,
  "total" DECIMAL(10,2) NOT NULL,
  "status" "OrderStatus" NOT NULL DEFAULT 'NEW',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Order_code_key" ON "Order"("code");
CREATE INDEX "Order_status_createdAt_idx" ON "Order"("status", "createdAt");
