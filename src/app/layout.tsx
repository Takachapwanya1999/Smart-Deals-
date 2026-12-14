import type { Metadata } from "next";
import { Header, Footer } from "@/components/site";
import { company } from "@/lib/catalogue";
import { siteUrl } from "@/lib/brand";
import { AnalyticsConsent } from "@/components/analytics-consent";
import { Suspense } from "react";
import "./globals.css";
export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: {
    default: "Smart Deals Global | International Mobility & Trade",
    template: "%s | Smart Deals Global",
  },
  description:
    "Integrated immigration, travel, vehicle sourcing, logistics and international trade support.",
  icons: {
    icon: [
      {
        url: "/assets/emblem.webp",
        type: "image/webp",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/assets/emblem.webp",
        type: "image/webp",
        media: "(prefers-color-scheme: dark)",
      },
    ],
  },
  openGraph: {
    type: "website",
    siteName: company.name,
    images: siteUrl() ? ["/assets/social-mobility.jpg"] : undefined,
  },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-ZA">
      <head>
        <link
          rel="preload"
          href="/assets/manrope.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
        <AnalyticsConsent id={process.env.NEXT_PUBLIC_GA_ID} />
      </body>
    </html>
  );
}
