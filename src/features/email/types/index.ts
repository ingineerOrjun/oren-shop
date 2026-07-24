/**
 * Email feature contracts — provider-agnostic. A leaf feature: it depends only
 * on shared domain + its own OrderEmail table, never on orders/checkout, so any
 * feature can send an order email by building {@link OrderEmailData}.
 */

/** The transactional order emails (matches the Prisma `OrderEmailType` enum) —
 *  one per meaningful lifecycle milestone. */
export type OrderEmailType =
  | "ORDER_RECEIVED"
  | "ORDER_CONFIRMED"
  | "ORDER_PACKED"
  | "ORDER_SHIPPED"
  | "ORDER_OUT_FOR_DELIVERY"
  | "ORDER_DELIVERED"
  | "ORDER_CANCELLED"
  | "PAYMENT_SUCCESSFUL"
  | "PAYMENT_FAILED"
  | "PAYMENT_EXPIRED";

/** A rendered message ready to send. */
export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

/** Result of a provider send. */
export interface EmailResult {
  ok: boolean;
  provider: string;
  messageId?: string;
  error?: string;
}

/**
 * Email delivery provider. Implementations do transport ONLY (no business logic,
 * no templating). Resend today; SES/SendGrid/Mailgun later implement the same
 * interface without touching callers.
 */
export interface EmailProvider {
  readonly id: string;
  send(message: EmailMessage): Promise<EmailResult>;
}

/** One line in an order email. */
export interface OrderEmailItem {
  title: string;
  variantLabel?: string;
  quantity: number;
  lineTotalPaisa: number;
}

/** Everything the order-email templates need (built by the caller from an order). */
export interface OrderEmailData {
  orderId: string;
  orderNumber: string;
  customerName: string;
  email: string;
  items: OrderEmailItem[];
  subtotalPaisa: number;
  shippingPaisa: number;
  totalPaisa: number;
  addressLine: string;
  etaLabel: string;
  paymentLabel: string;
  /** Absolute link to the order detail / confirmation. */
  orderUrl: string;
}
