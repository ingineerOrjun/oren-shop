/**
 * SEO constants — single source of truth for site identity used across
 * metadata, structured data, sitemap, and canonical URLs.
 */

export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL ?? "https://orenshop.com").replace(
  /\/+$/,
  "",
);

export const SITE_NAME = "Oren Shop";
export const SITE_TAGLINE = "Shop electronics, fashion, home & more — cash on delivery across Nepal.";
export const DEFAULT_OG_IMAGE = "/og-default.png";
export const TWITTER_HANDLE = "@orenshop";
export const LOCALE = "en_NP";
export const CURRENCY = "NPR";

/** Absolute URL from a site-relative path. */
export function absoluteUrl(path: string): string {
  if (path.startsWith("http")) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
