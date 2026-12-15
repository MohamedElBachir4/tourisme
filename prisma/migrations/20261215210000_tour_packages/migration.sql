-- CreateEnum
CREATE TYPE "PackageItemKind" AS ENUM ('lodging', 'transport', 'meals', 'guide', 'activity');

-- CreateEnum
CREATE TYPE "PackageRegion" AS ENUM ('north', 'east', 'south');

-- CreateTable
CREATE TABLE "TourPackage" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "region" "PackageRegion" NOT NULL,
    "regionLabel" JSONB NOT NULL,
    "name" JSONB NOT NULL,
    "description" JSONB NOT NULL,
    "longDescription" JSONB NOT NULL,
    "durationDays" INTEGER NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "distanceKm" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TourPackage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PackageItem" (
    "id" TEXT NOT NULL,
    "packageId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "kind" "PackageItemKind" NOT NULL,
    "name" JSONB NOT NULL,
    "description" JSONB NOT NULL,
    "priceDzd" DECIMAL(12,2) NOT NULL,
    "carbonKg" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "includedByDefault" BOOLEAN NOT NULL DEFAULT true,
    "removable" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PackageItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PackageReview" (
    "id" TEXT NOT NULL,
    "packageId" TEXT NOT NULL,
    "authorName" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT NOT NULL,
    "approved" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PackageReview_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TourPackage_slug_key" ON "TourPackage"("slug");

-- CreateIndex
CREATE INDEX "TourPackage_published_sortOrder_idx" ON "TourPackage"("published", "sortOrder");

-- CreateIndex
CREATE INDEX "PackageItem_packageId_sortOrder_idx" ON "PackageItem"("packageId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "PackageItem_packageId_code_key" ON "PackageItem"("packageId", "code");

-- CreateIndex
CREATE INDEX "PackageReview_packageId_approved_createdAt_idx" ON "PackageReview"("packageId", "approved", "createdAt");

-- AddForeignKey
ALTER TABLE "PackageItem" ADD CONSTRAINT "PackageItem_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "TourPackage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PackageReview" ADD CONSTRAINT "PackageReview_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "TourPackage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
