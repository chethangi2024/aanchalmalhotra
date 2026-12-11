import type { Metadata } from "next";
import { Crimson_Text } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ImageProtection from "@/components/layout/ImageProtection";
import JsonLd from "@/components/seo/JsonLd";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  getPersonSchema,
  getWebSiteSchema,
} from "@/lib/seo";

// Crimson Text - primary typography throughout the entire website
const crimsonText = Crimson_Text({
  variable: "--font-crimson-text",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Aanchal Malhotra | Oral Historian & Writer",
  description:
    "Official website of Aanchal Malhotra, oral historian and author of Remnants of a Separation, In the Language of Remembering, and The Book of Everlasting Things.",
  keywords: [
    "Aanchal Malhotra",
    "Oral Historian",
    "Remnants of a Separation",
    "In the Language of Remembering",
    "The Book of Everlasting Things",
    "Bahrisons",
    "Material Memory",
  ],
  openGraph: {
    title: "Aanchal Malhotra | Oral Historian & Writer",
    description:
      "Official website of Aanchal Malhotra, oral historian and author of Remnants of a Separation, In the Language of Remembering, and The Book of Everlasting Things.",
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        alt: "Aanchal Malhotra — Oral Historian & Writer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aanchal Malhotra | Oral Historian & Writer",
    description:
      "Official website of Aanchal Malhotra, oral historian and author of Remnants of a Separation, In the Language of Remembering, and The Book of Everlasting Things.",
    images: [DEFAULT_OG_IMAGE],
  },
  icons: {
    icon: "/icon.png",
  },
  verification: {
    google: "DXdiqWzTMGalj5N-JiJu-eND4uB5yK5V-FIRQ79VL5E",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${crimsonText.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-text-primary)] antialiased">
        <JsonLd data={[getPersonSchema(), getWebSiteSchema()]} />
        <ImageProtection />
        <Header />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
