import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import type { ReactNode } from "react";

import { AnnouncementBar } from "@/components/layout/announcement-bar";
import { Footer } from "@/components/layout/footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ChunkErrorHandler } from "@/components/shared/chunk-error-handler";
import { MotionProvider } from "@/components/shared/motion-provider";
import { ToastProvider } from "@/components/ui/toast";
import { NextAuthProvider } from "@/components/providers/session-provider";
import { CartProvider } from "@/features/cart/cart-context";
import { OrdersProvider } from "@/features/orders/orders-context";
import { SavedDesignsProvider } from "@/features/designs/saved-designs-context";
import { WishlistProvider } from "@/features/wishlist/wishlist-context";
import { siteConfig } from "@/config/site";

import "./globals.css";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant-garamond",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} (${siteConfig.shortName}) — ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  keywords: [
    "WearYourDesign",
    "WYD",
    "fashion-tech",
    "custom clothing",
    "accessories",
    "jewellery",
    "design studio",
    "independent fashion",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: siteConfig.name,
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: `${siteConfig.name} — ${siteConfig.tagline}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F6F1E9",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${inter.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-background font-sans text-foreground antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-contrast focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-ivory focus:shadow-md"
        >
          Skip to main content
        </a>

        <ChunkErrorHandler />
        <MotionProvider>
          <ToastProvider>
            <NextAuthProvider>
              <WishlistProvider>
                <SavedDesignsProvider>
                  <OrdersProvider>
                    <CartProvider>
                      <AnnouncementBar />
                      <SiteHeader />
                      <main id="main-content" className="flex flex-1 flex-col">
                        {children}
                      </main>
                      <Footer />
                    </CartProvider>
                  </OrdersProvider>
                </SavedDesignsProvider>
              </WishlistProvider>
            </NextAuthProvider>
          </ToastProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
