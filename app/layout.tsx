import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Generic Catalog Starter",
  description: "A generic starter template for catalogs and curated collections.",
  metadataBase: new URL("https://example.com"),
  keywords: ["catalog", "template", "starter", "nextjs"],
  authors: [{ name: "Template Author" }],
  creator: "Template Author",
  publisher: "Template Author",

  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://example.com",
    siteName: "Generic Catalog Starter",
    title: "Generic Catalog Starter",
    description: "A generic starter template for catalogs and curated collections.",
    images: [
      {
        url: "/images/template-og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Generic Catalog Starter",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    site: "@your_handle",
    creator: "@your_handle",
    title: "Generic Catalog Starter",
    description: "A generic starter template for catalogs and curated collections.",
    images: ["/images/template-og-image.jpg"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  appLinks: {
    web: {
      url: "https://example.com",
      should_fallback: true,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} bg-zinc-50 text-zinc-900 min-h-screen flex flex-col`}
      >
        <Header />
        <main className="flex-grow">
          {children}
          <Analytics />
        </main>
        <Footer />
      </body>
    </html>
  );
}
