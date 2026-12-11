import type { Metadata } from "next";
import type { Book } from "@/data/types";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://aanchalmalhotra.com"
).replace(/\/$/, "");

export const SITE_NAME = "Aanchal Malhotra";
export const DEFAULT_OG_IMAGE = "/images/author-portrait.webp";

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "book" | "profile" | "article";
}

export function createPageMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  imageAlt = "Aanchal Malhotra — Oral Historian & Writer",
  type = "website",
}: PageMetadataOptions): Metadata {
  const canonicalPath = path === "/" ? "/" : path.replace(/\/$/, "");
  const fullUrl = canonicalPath === "/" ? `${SITE_URL}/` : `${SITE_URL}${canonicalPath}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title,
      description,
      url: fullUrl,
      siteName: SITE_NAME,
      type,
      locale: "en_US",
      images: [
        {
          url: image,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export function getPersonSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: "Aanchal Malhotra",
    url: `${SITE_URL}/`,
    image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
    jobTitle: "Oral Historian & Writer",
    description:
      "Oral historian and writer based in New Delhi, India; co-founder of the Museum of Material Memory and Head of Oral History Projects at South Asia Speaks.",
    homeLocation: {
      "@type": "Place",
      name: "New Delhi, India",
    },
    sameAs: [
      "https://instagram.com/aanchalmalhotra",
      "https://twitter.com/AanchalMalhotra",
      "https://museumofmaterialmemory.com/",
      "https://southasiaspeaks.org/",
    ],
  };
}

export function getWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "Aanchal Malhotra | Oral Historian & Writer",
    url: `${SITE_URL}/`,
    inLanguage: "en",
    publisher: {
      "@id": `${SITE_URL}/#person`,
    },
  };
}

export function getBreadcrumbSchema(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.path === "/" ? `${SITE_URL}/` : `${SITE_URL}${item.path}`,
    })),
  };
}

export function getBookSchema(book: Book, description: string) {
  const bookUrl = `${SITE_URL}/books/${book.slug}`;
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Book",
    "@id": `${bookUrl}#book`,
    name: book.title,
    url: bookUrl,
    image: `${SITE_URL}${book.coverImage}`,
    description,
    author: {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Aanchal Malhotra",
    },
    inLanguage: "en",
  };

  if (book.subtitle) {
    schema.alternateName = `${book.title}: ${book.subtitle}`;
  }
  if (book.publisherCredit) {
    schema.publisher = {
      "@type": "Organization",
      name: book.publisherCredit,
    };
  }
  if (book.editions && book.editions.length > 0) {
    schema.workExample = book.editions.map((ed) => ({
      "@type": "Book",
      name: ed.title || book.title,
      bookEdition: ed.region,
      inLanguage: ed.language,
      publisher: {
        "@type": "Organization",
        name: ed.publisher,
      },
      ...(ed.year ? { datePublished: String(ed.year) } : {}),
    }));
  }

  return schema;
}
