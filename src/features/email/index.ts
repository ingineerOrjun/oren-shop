/**
 * Email feature — public API. A leaf feature: send transactional order emails
 * through a provider abstraction (Resend, with an inspectable log fallback) and
 * a swappable queue, deduped by the OrderEmail table. Callers build
 * {@link OrderEmailData} and call `queueOrderEmail` (non-blocking).
 */

export { sendOrderEmail, queueOrderEmail, type SendOutcome } from "./service/email.service";
export { emailProvider, setEmailProvider } from "./providers/registry";
export { emailQueue, setEmailQueue, immediateEmailQueue, type EmailQueue } from "./queue/queue";
export { emailRepository } from "./server/email.repository";
export { renderOrderEmail } from "./templates/render";
export { OrderEmail, ORDER_EMAIL_CONTENT } from "./templates/order-email";
export { sentEmailLog } from "./providers/log";
export type {
  EmailMessage,
  EmailProvider,
  EmailResult,
  OrderEmailData,
  OrderEmailItem,
  OrderEmailType,
} from "./types";
