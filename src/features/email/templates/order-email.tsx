import {
  Body,
  Column,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

import { formatNPR } from "@/lib/money";

import type { OrderEmailData, OrderEmailType } from "../types";

/**
 * OrderEmail — one branded, responsive React Email template that renders all 5
 * transactional order emails (received / confirmed / shipped / delivered /
 * cancelled), varying only the headline, message, and whether the itemized
 * summary is shown. Inline styles only (email-client safe); brand orange
 * hardcoded (emails can't rely on CSS variables). Money via `formatNPR`.
 */

const BRAND = "#F97316";
const INK = "#0f172a";
const MUTED = "#64748b";
const BORDER = "#e2e8f0";
const BG = "#f8fafc";

interface Content {
  subject: (o: OrderEmailData) => string;
  preview: (o: OrderEmailData) => string;
  heading: string;
  message: string;
  cta: string;
  showItems: boolean;
}

export const ORDER_EMAIL_CONTENT: Record<OrderEmailType, Content> = {
  ORDER_RECEIVED: {
    subject: (o) => `We received your order ${o.orderNumber}`,
    preview: (o) => `Order ${o.orderNumber} received — pay on delivery`,
    heading: "Thanks for your order!",
    message:
      "We've received your order and will confirm it shortly. You'll pay with cash when it arrives. We'll call to verify before delivery.",
    cta: "View your order",
    showItems: true,
  },
  ORDER_CONFIRMED: {
    subject: (o) => `Your order ${o.orderNumber} is confirmed`,
    preview: (o) => `Order ${o.orderNumber} confirmed`,
    heading: "Your order is confirmed",
    message: "Good news — we've confirmed your order and it's now being prepared.",
    cta: "Track your order",
    showItems: true,
  },
  ORDER_PACKED: {
    subject: (o) => `Your order ${o.orderNumber} is packed`,
    preview: (o) => `Order ${o.orderNumber} is packed and ready`,
    heading: "Your order is packed",
    message: "Your order is packed and ready to hand over to the courier. We'll let you know when it ships.",
    cta: "Track your order",
    showItems: true,
  },
  ORDER_SHIPPED: {
    subject: (o) => `Your order ${o.orderNumber} has shipped`,
    preview: (o) => `Order ${o.orderNumber} is on the way`,
    heading: "Your order is on the way",
    message: "Your order has been shipped and is heading to you. Keep your phone handy for the courier.",
    cta: "Track your order",
    showItems: true,
  },
  ORDER_OUT_FOR_DELIVERY: {
    subject: (o) => `Your order ${o.orderNumber} is out for delivery`,
    preview: (o) => `Order ${o.orderNumber} arrives today`,
    heading: "Out for delivery",
    message: "Your order is out for delivery and should arrive today. Please keep cash ready for delivery.",
    cta: "Track your order",
    showItems: true,
  },
  ORDER_DELIVERED: {
    subject: (o) => `Your order ${o.orderNumber} was delivered`,
    preview: (o) => `Order ${o.orderNumber} delivered`,
    heading: "Delivered — enjoy!",
    message: "Your order has been delivered. We hope you love it. Thank you for shopping with Oren Shop.",
    cta: "View your order",
    showItems: true,
  },
  ORDER_CANCELLED: {
    subject: (o) => `Your order ${o.orderNumber} was cancelled`,
    preview: (o) => `Order ${o.orderNumber} cancelled`,
    heading: "Your order was cancelled",
    message:
      "Your order has been cancelled and no payment is due. If this wasn't expected, please reach out and we'll help.",
    cta: "View your order",
    showItems: false,
  },
  PAYMENT_SUCCESSFUL: {
    subject: (o) => `Payment received for order ${o.orderNumber}`,
    preview: (o) => `Payment successful — order ${o.orderNumber} confirmed`,
    heading: "Payment received — thank you!",
    message: "We've received your online payment and confirmed your order. Here's your receipt.",
    cta: "View your order",
    showItems: true,
  },
  PAYMENT_FAILED: {
    subject: (o) => `Payment failed for order ${o.orderNumber}`,
    preview: (o) => `Payment didn't go through — order ${o.orderNumber}`,
    heading: "Your payment didn't go through",
    message:
      "We couldn't complete your online payment, so this order was cancelled and nothing was charged. You can place the order again anytime.",
    cta: "Try again",
    showItems: false,
  },
  PAYMENT_EXPIRED: {
    subject: (o) => `Payment window expired for order ${o.orderNumber}`,
    preview: (o) => `Payment expired — order ${o.orderNumber}`,
    heading: "Your payment window expired",
    message:
      "Your reserved items were held for 15 minutes and the payment wasn't completed in time, so the order was cancelled. Nothing was charged — feel free to order again.",
    cta: "Shop again",
    showItems: false,
  },
};

function money(paisa: number) {
  return formatNPR(paisa);
}

export function OrderEmail({ type, data }: { type: OrderEmailType; data: OrderEmailData }) {
  const content = ORDER_EMAIL_CONTENT[type];

  return (
    <Html lang="en">
      <Head />
      <Preview>{content.preview(data)}</Preview>
      <Body style={{ backgroundColor: BG, margin: 0, padding: "24px 0", fontFamily: "Arial, Helvetica, sans-serif" }}>
        <Container style={{ maxWidth: "560px", margin: "0 auto", backgroundColor: "#ffffff", borderRadius: "12px", border: `1px solid ${BORDER}`, overflow: "hidden" }}>
          {/* Header */}
          <Section style={{ padding: "20px 28px", borderBottom: `1px solid ${BORDER}` }}>
            <Text style={{ margin: 0, fontSize: "20px", fontWeight: 700, color: INK }}>
              <span style={{ color: BRAND }}>Oren</span> Shop
            </Text>
          </Section>

          {/* Hero */}
          <Section style={{ padding: "28px 28px 8px" }}>
            <Heading as="h1" style={{ margin: "0 0 8px", fontSize: "22px", color: INK }}>
              {content.heading}
            </Heading>
            <Text style={{ margin: "0 0 4px", fontSize: "14px", color: MUTED }}>
              Order <strong style={{ color: INK }}>{data.orderNumber}</strong>
            </Text>
            <Text style={{ margin: "12px 0 0", fontSize: "15px", lineHeight: "22px", color: INK }}>{content.message}</Text>
          </Section>

          {/* Items */}
          {content.showItems && data.items.length > 0 && (
            <Section style={{ padding: "12px 28px" }}>
              <Hr style={{ borderColor: BORDER, margin: "8px 0 16px" }} />
              {data.items.map((item, i) => (
                <Row key={i} style={{ marginBottom: "8px" }}>
                  <Column>
                    <Text style={{ margin: 0, fontSize: "14px", color: INK }}>
                      {item.title}
                      {item.variantLabel ? ` · ${item.variantLabel}` : ""}
                    </Text>
                    <Text style={{ margin: 0, fontSize: "12px", color: MUTED }}>Qty {item.quantity}</Text>
                  </Column>
                  <Column style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <Text style={{ margin: 0, fontSize: "14px", color: INK }}>{money(item.lineTotalPaisa)}</Text>
                  </Column>
                </Row>
              ))}

              <Hr style={{ borderColor: BORDER, margin: "16px 0" }} />
              <Row>
                <Column><Text style={{ margin: "0 0 4px", fontSize: "14px", color: MUTED }}>Subtotal</Text></Column>
                <Column style={{ textAlign: "right" }}><Text style={{ margin: "0 0 4px", fontSize: "14px", color: INK }}>{money(data.subtotalPaisa)}</Text></Column>
              </Row>
              <Row>
                <Column><Text style={{ margin: "0 0 4px", fontSize: "14px", color: MUTED }}>Shipping</Text></Column>
                <Column style={{ textAlign: "right" }}><Text style={{ margin: "0 0 4px", fontSize: "14px", color: INK }}>{money(data.shippingPaisa)}</Text></Column>
              </Row>
              <Row>
                <Column><Text style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: INK }}>Total</Text></Column>
                <Column style={{ textAlign: "right" }}><Text style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: INK }}>{money(data.totalPaisa)}</Text></Column>
              </Row>
            </Section>
          )}

          {/* Delivery + payment */}
          <Section style={{ padding: "8px 28px 4px" }}>
            <Hr style={{ borderColor: BORDER, margin: "8px 0 16px" }} />
            <Text style={{ margin: "0 0 4px", fontSize: "13px", color: MUTED }}>Deliver to</Text>
            <Text style={{ margin: "0 0 12px", fontSize: "14px", color: INK }}>
              {data.customerName}
              <br />
              {data.addressLine}
            </Text>
            <Text style={{ margin: "0 0 4px", fontSize: "13px", color: MUTED }}>
              {data.etaLabel} · Payment: {data.paymentLabel}
            </Text>
          </Section>

          {/* CTA */}
          <Section style={{ padding: "20px 28px 28px", textAlign: "center" }}>
            <Link
              href={data.orderUrl}
              style={{ display: "inline-block", backgroundColor: BRAND, color: "#ffffff", fontSize: "15px", fontWeight: 600, textDecoration: "none", padding: "12px 24px", borderRadius: "10px" }}
            >
              {content.cta}
            </Link>
          </Section>

          {/* Footer */}
          <Section style={{ padding: "16px 28px", borderTop: `1px solid ${BORDER}`, backgroundColor: BG }}>
            <Text style={{ margin: 0, fontSize: "12px", color: MUTED, textAlign: "center" }}>
              Oren Shop · Made in Nepal · Cash on delivery available
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
