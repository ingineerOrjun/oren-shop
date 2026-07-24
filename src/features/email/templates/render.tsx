import { render } from "@react-email/render";
import * as React from "react";

import type { EmailMessage, OrderEmailData, OrderEmailType } from "../types";
import { ORDER_EMAIL_CONTENT, OrderEmail } from "./order-email";

/**
 * Render an order email to a ready-to-send message (subject + HTML + plaintext).
 * The plaintext part is generated from the same component so every email has a
 * text fallback for clients that block HTML.
 */
export async function renderOrderEmail(
  type: OrderEmailType,
  data: OrderEmailData,
): Promise<Omit<EmailMessage, "to">> {
  const element = <OrderEmail type={type} data={data} />;
  const [html, text] = await Promise.all([render(element), render(element, { plainText: true })]);
  return { subject: ORDER_EMAIL_CONTENT[type].subject(data), html, text };
}
