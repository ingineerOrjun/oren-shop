import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { footerNav, mainNav } from "@/config/nav";
import { AnalyticsProvider } from "@/features/analytics";
import { CartProvider } from "@/features/cart/client/cart-context";
import { CartDrawer } from "@/features/cart/components/cart-drawer";
import { JsonLd, organizationLd, SITE_URL, websiteLd } from "@/features/seo";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  // Resolves relative canonical/OG URLs from the metadata builders to absolute.
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Oren Shop — Online shopping in Nepal",
    template: "%s · Oren Shop",
  },
  description:
    "Shop electronics, fashion, home and more — with cash on delivery across Nepal.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <JsonLd data={[organizationLd(), websiteLd()]} />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AnalyticsProvider>
            <CartProvider>
              <TooltipProvider delayDuration={300}>
                <Header navItems={mainNav} />
                {children}
                <Footer sections={footerNav} />
                <CartDrawer />
                <Toaster />
              </TooltipProvider>
            </CartProvider>
          </AnalyticsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
