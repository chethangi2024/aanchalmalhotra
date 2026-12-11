import type { Metadata } from "next";
import BookLanding from "@/components/books/BookLanding";
import FeaturedBookSpotlight from "@/components/books/FeaturedBookSpotlight";
import AuthorWorkspaceSection from "@/components/author/AuthorWorkspaceSection";
import { getAllBooks, getBookBySlug } from "@/data/books";
import { featuredBookConfig } from "@/data/featuredBook";
import { authorHomepageData } from "@/data/authorHomepage";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Aanchal Malhotra | Oral Historian & Writer",
  description:
    "Official website of Aanchal Malhotra, oral historian and author of Remnants of a Separation, In the Language of Remembering, and The Book of Everlasting Things.",
  path: "/",
});

export default function Home() {
  const allBooks = getAllBooks();

  // Section 01: The three published main books
  const landingThreeBooks = [
    allBooks.find((b) => b.slug === "remnants-of-a-separation")!,
    allBooks.find((b) => b.slug === "in-the-language-of-remembering")!,
    allBooks.find((b) => b.slug === "the-book-of-everlasting-things")!,
  ].filter(Boolean);

  // Section 02: Featured upcoming book spotlight (A Handful of Home)
  const featuredBook =
    getBookBySlug(featuredBookConfig.bookSlug) ||
    allBooks.find((b) => b.slug === "a-handful-of-home")!;

  return (
    <div id="homepage-content">
      <h1 className="sr-only">Aanchal Malhotra — Oral Historian &amp; Writer</h1>
      {/* SECTION 01: Three-book landing composition */}
      <BookLanding books={landingThreeBooks} />

      {/* SECTION 02: Forthcoming book spotlight (A Handful of Home) */}
      {featuredBook && (
        <FeaturedBookSpotlight
          book={featuredBook}
          details={featuredBookConfig.customDetails}
        />
      )}

      {/* SECTION 03: Author / Biography / Workspace Section */}
      <AuthorWorkspaceSection data={authorHomepageData} />
    </div>
  );
}
