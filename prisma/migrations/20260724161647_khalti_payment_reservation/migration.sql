-- AlterEnum
ALTER TYPE "InventoryReason" ADD VALUE 'COMMIT';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "OrderEmailType" ADD VALUE 'PAYMENT_SUCCESSFUL';
ALTER TYPE "OrderEmailType" ADD VALUE 'PAYMENT_FAILED';
ALTER TYPE "OrderEmailType" ADD VALUE 'PAYMENT_EXPIRED';

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "reservationExpiresAt" TIMESTAMP(3),
ADD COLUMN     "transactionId" TEXT;

-- CreateIndex
CREATE INDEX "Payment_providerRef_idx" ON "Payment"("providerRef");

-- CreateIndex
CREATE INDEX "Payment_status_reservationExpiresAt_idx" ON "Payment"("status", "reservationExpiresAt");
