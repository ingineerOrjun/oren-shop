/** Inventory feature — public API. */
export {
  availableStock,
  isInStock,
  isProductInStock,
  totalAvailable,
  type StockLevel,
} from "./domain/availability";

// Stock writes (server-only; each op runs inside the caller's Prisma transaction)
export { inventoryRepository, type StockItem } from "./server/inventory.repository";
export { InventoryError, isInventoryError, type InventoryErrorCode } from "./lib/errors";
