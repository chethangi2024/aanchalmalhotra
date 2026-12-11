"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Book } from "@/data/types";
import { FeaturedHomepageSection } from "@/data/featuredBook";

interface FeaturedBookSpotlightProps {
  book: Book;
  details?: FeaturedHomepageSection;
}

export default function FeaturedBookSpotlight({
  book,
  details,
}: FeaturedBookSpotlightProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const contentContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion || !sectionRef.current) return;

    let cancelled = false;
    let ctx: { revert: () => void } | undefined;

    import("@/lib/animations").then(({ registerGSAP, gsap }) => {
      if (cancelled || !sectionRef.current) return;
      registerGSAP();

      ctx = gsap.context(() => {
        // Gentle editorial entrance timeline coordinated with ScrollTrigger
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 96%",
            toggleActions: "play none none none",
          },
        });

        // 1. Image container fade & subtle float reveal
        tl.fromTo(
          imageContainerRef.current,
          {
            opacity: 0,
            y: 12,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: "power2.out",
          }
        );

        // 2. Editorial text elements reveal with quiet stagger
        tl.fromTo(
          ".spotlight-text-reveal",
          {
            opacity: 0,
            y: 10,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.06,
            ease: "power2.out",
          },
          "-=0.35"
        );
      }, sectionRef);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section
      id="featured-forthcoming-book"
      ref={sectionRef}
      className="relative w-full py-10 sm:py-14 md:py-20 bg-[var(--color-bg-pure)] border-t border-[var(--color-border)] scroll-mt-20"
      aria-labelledby="spotlight-title"
    >
      <div className="editorial-container">
        {/* Centred Combined Unit: Book Cover on Left, Synopsis Text on Right */}
        <div className="w-full flex justify-center">
          <div className="w-full max-w-[960px] flex flex-col md:flex-row items-center justify-center gap-8 md:gap-10 lg:gap-14">
            {/* Left Column: Complete book cover edge-to-edge at its natural aspect ratio without grey background, white frame, padding or shadows */}
            <div className="w-full md:w-auto shrink-0 flex justify-center">
              <div
                ref={imageContainerRef}
                className="relative w-[280px] sm:w-[320px] md:w-[340px] will-change-transform"
                style={{ aspectRatio: "7290 / 8581" }}
              >
                <Image
                  src={details?.coverImage || book.coverImage}
                  alt={book.coverAlt || `Cover artwork for ${book.title}`}
                  fill
                  sizes="(max-width: 640px) 280px, (max-width: 768px) 320px, 340px"
                  loading="lazy"
                  className="object-cover object-center"
                />
              </div>
            </div>

            {/* Right Column: Literary Hierarchy & Synopsis */}
            <div
              ref={contentContainerRef}
              className="w-full max-w-[520px] flex flex-col justify-center text-left"
            >
              {/* Publication Label */}
              <div className="spotlight-text-reveal mb-2">
                <span className="text-[12px] tracking-[0.15em] text-[var(--color-accent-mustard)] uppercase font-semibold">
                  FORTHCOMING IN MAY 2027
                </span>
              </div>

              {/* Book Title */}
              <h2
                id="spotlight-title"
                className="spotlight-text-reveal font-[family-name:var(--font-serif-display)] font-normal text-[22px] leading-snug text-[var(--color-text-primary)] uppercase tracking-wide m-0"
                style={{
                  wordBreak: "normal",
                  overflowWrap: "break-word",
                }}
              >
                A HANDFUL OF HOME
              </h2>

              {/* Subtitle - Italicised */}
              <p
                className="spotlight-text-reveal mt-2 mb-4 font-[family-name:var(--font-serif-body)] italic font-normal text-[16px] sm:text-[17px] leading-relaxed text-[var(--color-text-secondary)] tracking-wider uppercase"
                style={{ fontStyle: "italic" }}
              >
                <em>THE PARTITION OF INDIA IN 100 OBJECTS</em>
              </p>

              {/* Exact Client Synopsis */}
              <div
                className="spotlight-text-reveal space-y-3 text-[#000000] font-[family-name:var(--font-serif-body)] text-[17px] leading-[24.2px] [font-variant-numeric:oldstyle-nums] m-0 mb-0 text-justify"
                style={{ textAlign: "justify", marginBottom: "0px" }}
              >
                <p className="m-0">
                  <em className="italic">A Handful of Home</em> is a museum you can hold in your hands.
                </p>
                <p className="m-0">
                  Containing 100 objects from the Partition of India, oral historian and expert Aanchal Malhotra transforms a complex history into a gentle and accessible introduction for younger readers. Through the quiet stories of everyday treasures, the vastness of Partition history becomes tangible; something a child can see, touch and understand. From a grandmother&apos;s gold bangle passed down through generations, to a red cap exchanged between two friends, and even a fifteen and a half foot crocodile head, readers will discover the resilience of the human spirit and the enduring power of memory.
                </p>
                <p className="m-0">
                  Vividly brought to life by Bangladeshi-British illustrator Maryam Huq, this book is a testament to the things we keep, the things we remember, and the stories that connect us all — no matter where we call home.
                </p>
              </div>

              {/* Call to Action Link */}
              <div
                className="spotlight-text-reveal flex items-center mt-2.5"
                style={{ marginTop: "10px" }}
              >
                <Link
                  href={`/books/${book.slug}`}
                  className="group inline-flex items-center gap-2 text-[13px] tracking-wider font-medium hover:text-[var(--color-accent-mustard)] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-accent-mustard)] no-underline m-0"
                >
                  <span>Read More</span>
                  <span
                    className="transition-transform duration-200 group-hover:translate-x-1 font-sans text-[13px]"
                    aria-hidden="true"
                  >
                    &rarr;
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

