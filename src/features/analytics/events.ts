/**
 * Analytics event catalog — the single source of truth for every event name and
 * its payload. A discriminated union so `track()` is fully type-checked: unknown
 * event names or wrong/missing props are compile errors. No scattered string keys.
 *
 * Conventions (see docs/ANALYTICS_PLAN.md): snake_case names + props, ids/slugs
 * not PII, money in `_paisa`.
 */

export type AnalyticsEvent =
  // Discovery / navigation
  | { name: "category_viewed"; category_slug: string; result_count: number; page: number }
  | { name: "collection_viewed"; collection_slug: string; result_count: number }
  | { name: "category_shortcut_clicked"; category_slug: string }
  // Product
  | {
      name: "product_viewed";
      product_id: string;
      slug: string;
      price_paisa: number;
      in_stock: boolean;
      category_slug?: string;
      brand_slug?: string;
    }
  | { name: "variant_selected"; product_id: string; option_name: string; option_value: string; available: boolean }
  | { name: "add_to_cart_clicked"; product_id: string; quantity: number; source: "pdp" | "card" }
  | { name: "add_to_cart_blocked"; product_id: string; reason: "no_variant" | "out_of_stock" }
  | { name: "wishlist_toggled"; product_id?: string; active: boolean; source: "pdp" | "card" }
  | { name: "related_product_clicked"; product_id: string; position: number }
  | { name: "recently_viewed_clicked"; product_id: string; position: number }
  // Listing controls
  | { name: "filter_applied"; category_slug?: string; filter_type: "brand" | "price" | "in_stock" }
  | { name: "filters_cleared"; category_slug?: string }
  | { name: "sort_changed"; sort: string; category_slug?: string }
  | { name: "pagination_changed"; page: number; category_slug?: string }
  | { name: "mobile_filters_opened"; category_slug?: string }
  // Search
  | { name: "search_performed"; query_length: number; has_results: boolean; result_count: number }
  | { name: "search_result_clicked"; query_length: number; position: number; product_id: string }
  | { name: "search_suggestion_clicked"; query_length: number; kind: "product" | "category" | "term" }
  | { name: "zero_results"; query_length: number }
  // Cart (M2-B1)
  | { name: "cart_viewed"; source: "drawer" | "page"; item_count: number }
  | { name: "item_added"; product_id: string; variant_id: string; quantity: number; source: "pdp" | "card" | "cart" }
  | { name: "item_removed"; variant_id: string; product_id?: string }
  | { name: "quantity_changed"; variant_id: string; quantity: number }
  | { name: "cart_cleared"; item_count: number }
  | { name: "coupon_attempted"; code_length: number }
  | { name: "checkout_started"; item_count: number; subtotal_paisa: number }
  // Checkout (M2-B2)
  | { name: "address_completed"; province: string }
  | { name: "shipping_selected"; zone: "valley" | "outside_valley"; fee_paisa: number }
  | { name: "payment_selected"; method: "cod" | "khalti" | "esewa" }
  | { name: "payment_initiated"; method: "cod" | "khalti" | "esewa"; order_number: string }
  | { name: "payment_completed"; method: "cod" | "khalti" | "esewa" }
  | { name: "payment_failed"; method: "cod" | "khalti" | "esewa"; reason: string }
  | { name: "order_created"; order_number: string; item_count: number; grand_total_paisa: number; payment_method: string }
  | { name: "order_failed"; reason: string }
  // Order lifecycle + email (M2-B3)
  | { name: "order_confirmed"; order_number: string }
  | { name: "order_shipped"; order_number: string }
  | { name: "order_delivered"; order_number: string }
  | { name: "order_cancelled"; order_number: string }
  | { name: "email_sent"; order_number: string; email_type: string }
  | { name: "email_opened"; order_number: string; email_type: string };

export type AnalyticsEventName = AnalyticsEvent["name"];
