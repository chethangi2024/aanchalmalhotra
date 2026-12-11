import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getBookBySlug, getAllBooks } from "@/data/books";
import BookDetailClient from "@/components/books/BookDetailClient";
import JsonLd from "@/components/seo/JsonLd";
import {
  createPageMetadata,
  getBookSchema,
  getBreadcrumbSchema,
} from "@/lib/seo";

interface Props {
  params: Promise<{ slug: string }>;
}

const BOOK_SEO_DESCRIPTIONS: Record<string, string> = {
  "a-handful-of-home":
    "A Handful of Home: The Partition of India in 100 Objects by Aanchal Malhotra, illustrated by Maryam Huq, introducing young readers to 1947 Partition history.",
  "bahrisons-chronicle-of-a-bookshop":
    "Bahrisons: Chronicle of a Bookshop by Aanchal Malhotra traces the seventy-year history of New Delhi's iconic Bahrisons Booksellers in Khan Market since 1953.",
  "the-book-of-everlasting-things":
    "The Book of Everlasting Things by Aanchal Malhotra is a historical novel following perfumer Samir Vij and calligrapher Firdaus Khan across Lahore, WWI, and Paris.",
  "in-the-language-of-remembering":
    "In the Language of Remembering by Aanchal Malhotra is an oral history tracing the cross-border, generational inheritance of the 1947 Partition across South Asia.",
  "remnants-of-a-separation":
    "Remnants of a Separation by Aanchal Malhotra is an oral history of the 1947 Partition told through personal objects and heirlooms carried across the border.",
};

function getBookSeoDescription(slug: string, title: string, fallback?: string): string {
  if (BOOK_SEO_DESCRIPTIONS[slug]) return BOOK_SEO_DESCRIPTIONS[slug];
  if (!fallback) return `Details and information about ${title} by Aanchal Malhotra.`;
  return fallback.length > 158 ? `${fallback.slice(0, 155).trimEnd()}...` : fallback;
}

export async function generateStaticParams() {
  const books = getAllBooks();
  return books.map((book) => ({
    slug: book.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const book = getBookBySlug(slug);

  if (!book) {
    return {
      title: "Book Not Found | Aanchal Malhotra",
    };
  }

  const description = getBookSeoDescription(slug, book.title, book.synopsis[0]);

  return createPageMetadata({
    title: `${book.title} | Aanchal Malhotra`,
    description,
    path: `/books/${book.slug}`,
    image: book.coverImage,
    imageAlt: book.coverAlt || `Front cover of ${book.title}`,
    type: "book",
  });
}

export default async function BookDetailPage({ params }: Props) {
  const { slug } = await params;
  const book = getBookBySlug(slug);

  if (!book) {
    notFound();
  }

  const description = getBookSeoDescription(slug, book.title, book.synopsis[0]);

  return (
    <>
      <JsonLd
        data={[
          getBookSchema(book, description),
          getBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Books", path: "/books" },
            { name: book.title, path: `/books/${book.slug}` },
          ]),
        ]}
      />
      <BookDetailClient book={book} />
    </>
  );
}
