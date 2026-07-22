/**
 * Cart feature — public API.
 *
 * Server consumers (route handlers, other features' server code) import domain,
 * repository, service, validation, and contract types from here. Client pieces
 * (`CartProvider`, `useCart`, `CartTrigger`, `CartDrawer`, page/drawer UI) live
 * under `./client` and `./components` and are imported directly by the layout /
 * pages — this keeps server-only code (Prisma, next/headers) out of the client
 * bundle, mirroring the catalog feature.
 */

// Cart contract + totals (single source of truth) — re-exported for convenience.
export {
  computeCartTotals,
  computeLineTotal,
  type CartLine,
  type CartTotals,
  type CartTotalsOptions,
} from "@/domain/cart";

// Domain operations (pure) + types
export {
  addLine,
  changeLineQuantity,
  countItems,
  mergeLines,
  removeLine,
  validateInventory,
  validateQuantity,
} from "./domain/operations";
export {
  CART_QUANTITY,
  type InventoryIssue,
  type InventoryValidation,
  type StockMap,
} from "./domain/types";

// Repository (server-only Prisma consumer) + snapshots
export {
  cartRepository,
  type CartOwner,
  type CartSnapshot,
  type ValidatedCart,
} from "./server/cart.repository";

// Service (server orchestration used by route handlers)
export {
  addItemToCart,
  clearCart,
  getCartPayload,
  getSessionCart,
  removeCartItem,
  updateCartItem,
} from "./server/cart.service";

// Wire contract + errors
export {
  type ApiResponse,
  type CartPayload,
  err,
  ok,
} from "./lib/api-contract";
export { CartError, isCartError, type CartErrorCode } from "./lib/errors";

// Validation
export {
  addItemSchema,
  removeItemSchema,
  updateItemSchema,
  type AddItemInput,
  type RemoveItemInput,
  type UpdateItemInput,
} from "./validation/schemas";
