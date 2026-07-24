/**
 * Orders feature — public API. Owns the order lifecycle (state machine), order
 * reads (account + admin), status transitions (validated, audited, stock-safe),
 * and guest order access. Client components live under `./components` and are
 * imported directly by pages (keeps server-only code out of the client bundle).
 */

// Domain — state machine (pure)
export {
  canTransition,
  getBadge,
  getColor,
  getTimeline,
  InvalidTransitionError,
  isCancellable,
  isRefundable,
  isTerminal,
  nextStatuses,
  ORDER_TRANSITIONS,
  transition,
} from "./domain/state-machine";
export type {
  AdminOrderListItem,
  OrderAddress,
  OrderDetail,
  OrderListItem,
  OrderPage,
} from "./domain/types";

// Server — repository + service + access
export { orderRepository, type AdminOrderQuery, type StatusChangeResult } from "./server/order.repository";
export {
  getGuestOrderDetail,
  getGuestOrderHistory,
  getOrderForAdmin,
  listOrdersForAdmin,
  transitionOrderStatus,
} from "./server/order.service";
export { accessibleOrderNumbers, canAccessOrder, grantOrderAccess } from "./server/access";
export { buildOrderEmailData, type OrderEmailSource } from "./server/email-data";

// Lib
export { OrderError, isOrderError, type OrderErrorCode } from "./lib/errors";
export { formatOrderDate, formatOrderDateTime } from "./lib/format";

// Validation
export {
  adminOrderQuerySchema,
  orderStatusSchema,
  statusUpdateSchema,
  type AdminOrderQueryInput,
  type StatusUpdateInput,
} from "./validation/schemas";
