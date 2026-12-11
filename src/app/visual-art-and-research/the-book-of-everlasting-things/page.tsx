import type { Metadata } from "next";
import EverlastingThingsClient from "@/components/visual-art/EverlastingThingsClient";
import { everlastingThingsSlides } from "@/data/visualArtData";
import JsonLd from "@/components/seo/JsonLd";
import { createPageMetadata, getBreadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "The Book of Everlasting Things — Research Guide | Aanchal Malhotra",
  description:
    "Visual research archives, photographic fieldwork, ittar distillery notes, and material studies for The Book of Everlasting Things by Aanchal Malhotra.",
  path: "/visual-art-and-research/the-book-of-everlasting-things",
  image: "/images/books/the-book-of-everlasting-things.jpg",
  imageAlt: "The Book of Everlasting Things — Research Guide",
  type: "article",
});

export default function TheBookOfEverlastingThingsPage() {
  return (
    <>
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Visual Art & Research", path: "/visual-art-and-research" },
          {
            name: "The Book of Everlasting Things",
            path: "/visual-art-and-research/the-book-of-everlasting-things",
          },
        ])}
      />
      <EverlastingThingsClient slides={everlastingThingsSlides} />
    </>
  );
}
