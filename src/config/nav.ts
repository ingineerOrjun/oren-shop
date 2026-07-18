import type { FooterSection, NavItem } from "@/components/layout/nav-types";

/**
 * App navigation config. Placeholder categories for M0 — replaced by
 * DB-driven categories in M1 (Catalog).
 */
export const mainNav: NavItem[] = [
  { label: "Electronics", href: "/c/electronics" },
  { label: "Fashion", href: "/c/fashion" },
  { label: "Home & Kitchen", href: "/c/home-kitchen" },
  { label: "Beauty", href: "/c/beauty" },
  { label: "Sports", href: "/c/sports" },
];

export const footerNav: FooterSection[] = [
  {
    title: "Shop",
    links: [
      { label: "All products", href: "/products" },
      { label: "Categories", href: "/categories" },
      { label: "Deals", href: "/deals" },
      { label: "New arrivals", href: "/new" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Contact us", href: "/contact" },
      { label: "Track order", href: "/orders/track" },
      { label: "Shipping & delivery", href: "/help/shipping" },
      { label: "Returns", href: "/help/returns" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Oren", href: "/about" },
      { label: "Careers", href: "/careers" },
      { label: "Blog", href: "/blog" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy policy", href: "/legal/privacy" },
      { label: "Terms of service", href: "/legal/terms" },
      { label: "Cash on delivery policy", href: "/legal/cod" },
    ],
  },
];
