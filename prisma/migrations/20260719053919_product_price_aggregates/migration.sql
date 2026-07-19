-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "inStock" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "minCompareAtPaisa" INTEGER,
ADD COLUMN     "minPriceInPaisa" INTEGER;

-- CreateIndex
CREATE INDEX "Product_status_minPriceInPaisa_idx" ON "Product"("status", "minPriceInPaisa");
