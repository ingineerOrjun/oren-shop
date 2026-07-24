/**
 * Build {@link OrderEmailData} from an order's core fields — the single mapping
 * used by both checkout (order-received) and the orders service (status-change
 * emails), so line/address shaping lives in one place.
 */

import type { OrderEmailData } from "@/features/email";
import { SITE_URL } from "@/features/seo";

export interface OrderEmailSource {
  orderId: string;
  orderNumber: string;
  address: {
    fullName: string;
    email: string;
    province: string;
    district: string;
    municipality: string;
    ward?: string;
    street?: string;
  };
  lines: { title: string; variantLabel?: string; quantity: number; unitPricePaisa: number }[];
  totals: { subtotalPaisa: number; shippingPaisa: number; totalPaisa: number };
  etaLabel: string;
  paymentLabel: string;
}

/** One-line address for emails. */
function addressLine(a: OrderEmailSource["address"]): string {
  return [a.street, a.ward && `Ward ${a.ward}`, a.municipality, a.district, a.province].filter(Boolean).join(", ");
}

export function buildOrderEmailData(source: OrderEmailSource): OrderEmailData {
  return {
    orderId: source.orderId,
    orderNumber: source.orderNumber,
    customerName: source.address.fullName,
    email: source.address.email,
    items: source.lines.map((l) => ({
      title: l.title,
      variantLabel: l.variantLabel,
      quantity: l.quantity,
      lineTotalPaisa: l.unitPricePaisa * l.quantity,
    })),
    subtotalPaisa: source.totals.subtotalPaisa,
    shippingPaisa: source.totals.shippingPaisa,
    totalPaisa: source.totals.totalPaisa,
    addressLine: addressLine(source.address),
    etaLabel: source.etaLabel,
    paymentLabel: source.paymentLabel,
    orderUrl: `${SITE_URL}/order/${source.orderNumber}`,
  };
}
