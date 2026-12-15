import type { Metadata } from "next";
import { Header, Footer } from "@/components/site";
import { company } from "@/lib/catalogue";
import { siteUrl } from "@/lib/brand";
import { AnalyticsConsent } from "@/components/analytics-consent";
import { Suspense, ViewTransition } from "react";
import "./globals.css";
import "./navigation.css";
export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: {
    default: "Smart Deals Global | Immigration, Travel & Trade",
    template: "%s | Smart Deals Global",
  },
  description: company.description,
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
    siteName: company.brand,
    locale: "en_ZA",
    images: ["/assets/social-mobility.jpg"],
  },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-ZA" data-scroll-behavior="smooth">
      <head>
        <link rel="describedby" type="text/plain" href="/llms.txt" />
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
        <ViewTransition name="page" update="auto" default="none">
          <main id="main">
            <noscript>
              <div className="shell text-guide">
                <a href="/llms-full.txt">
                  Read the Smart Deals Global site guide
                </a>
              </div>
            </noscript>
            {children}
          </main>
        </ViewTransition>
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
        <AnalyticsConsent id={process.env.NEXT_PUBLIC_GA_ID} />
      </body>
    </html>
  );
}
