"use client";

import { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { LightboxItem } from "@/data/types";
import RemnantsReadingGuide from "@/components/books/RemnantsReadingGuide";

const GalleryLightbox = dynamic(() => import("@/components/ui/GalleryLightbox"), {
  ssr: false,
});

export default function ReadingGuidePageClient() {
  const [activeLightboxItem, setActiveLightboxItem] = useState<{
    items: LightboxItem[];
    index: number;
  } | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    let cancelled = false;
    let ctx: { revert: () => void } | undefined;

    import("@/lib/animations").then(({ registerGSAP, gsap }) => {
      if (cancelled) return;
      const guide = document.getElementById("reading-guide");
      if (!guide) return;

      registerGSAP();

      ctx = gsap.context(() => {
        const items = gsap.utils.toArray<HTMLElement>(
          "#reading-guide > div > .book-reveal-section"
        );
        items.forEach((item) => {
          // Keep sections already in the initial viewport visible immediately
          if (item.getBoundingClientRect().top < window.innerHeight * 0.92) {
            return;
          }
          gsap.fromTo(
            item,
            { opacity: 0, y: 12 },
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              ease: "power2.out",
              scrollTrigger: {
                trigger: item,
                start: "top 96%",
                toggleActions: "play none none none",
              },
            }
          );
        });
      }, guide);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleScrollToTop = useCallback(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setActiveLightboxItem(null);
  }, []);

  const handlePrevImage = useCallback(() => {
    setActiveLightboxItem((prev) => {
      if (!prev || prev.items.length <= 1) return prev;
      return {
        ...prev,
        index: (prev.index - 1 + prev.items.length) % prev.items.length,
      };
    });
  }, []);

  const handleNextImage = useCallback(() => {
    setActiveLightboxItem((prev) => {
      if (!prev || prev.items.length <= 1) return prev;
      return {
        ...prev,
        index: (prev.index + 1) % prev.items.length,
      };
    });
  }, []);

  return (
    <div
      className="w-full bg-[#FAF8F5] pt-6 sm:pt-8 md:pt-10 pb-20 md:pb-28"
    >
      <div className="editorial-container">
        <div className="w-full font-[family-name:var(--font-serif-body)] text-left">
          {/* Reading Guide Content */}
          <RemnantsReadingGuide
            onOpenLightbox={(items, index) =>
              setActiveLightboxItem({ items, index })
            }
          />
          <div className="mt-14 pt-6 border-t border-[var(--color-border-subtle)] flex flex-wrap items-center justify-between gap-4 text-[15px] text-[var(--color-text-secondary)]">
            <Link
              href="/books/remnants-of-a-separation"
              className="hover:text-[var(--color-accent-mustard)] transition-colors"
            >
              &larr; Back to Remnants of a Separation
            </Link>
            <Link
              href="/visual-art-and-research"
              className="hover:text-[var(--color-accent-mustard)] transition-colors"
            >
              Visual Art &amp; Research &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* SHARED GALLERY LIGHTBOX */}
      <GalleryLightbox
        isOpen={Boolean(activeLightboxItem && activeLightboxItem.items.length > 0)}
        items={activeLightboxItem ? activeLightboxItem.items : []}
        currentIndex={activeLightboxItem ? activeLightboxItem.index : 0}
        onClose={handleCloseLightbox}
        onPrev={handlePrevImage}
        onNext={handleNextImage}
      />

      {/* FLOATING BACK-TO-TOP BUTTON */}
      <button
        type="button"
        onClick={handleScrollToTop}
        aria-label="Scroll back to top"
        className={`fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center bg-[#FAF8F5]/90 hover:bg-[#FFFFFF] text-[#222222] hover:text-[#947D53] border border-[#E5E1D8] shadow-md hover:shadow-lg cursor-pointer transition-all duration-300 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#947D53] ${
          showScrollTop
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        <svg
          className="w-4 h-4 sm:w-5 sm:h-5 -translate-y-0.5"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
        </svg>
      </button>
    </div>
  );
}
