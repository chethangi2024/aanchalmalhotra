import type { Metadata } from "next";
import ReadingGuidePageClient from "@/components/books/ReadingGuidePageClient";
import JsonLd from "@/components/seo/JsonLd";
import { createPageMetadata, getBreadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Remnants of a Separation — A Reading Guide | Aanchal Malhotra",
  description:
    "Companion reading guide, oral history archive, chapter breakdown, and material memory exhibition notes for Remnants of a Separation by Aanchal Malhotra.",
  path: "/books/remnants-of-a-separation/reading-guide",
  image: "/images/books/remnants-of-a-separation.jpg",
  imageAlt: "Remnants of a Separation Reading Guide",
  type: "article",
});

export default function ReadingGuidePage() {
  return (
    <>
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Books", path: "/books" },
          { name: "Remnants of a Separation", path: "/books/remnants-of-a-separation" },
          { name: "Reading Guide", path: "/books/remnants-of-a-separation/reading-guide" },
        ])}
      />
      <ReadingGuidePageClient />
    </>
  );
}
