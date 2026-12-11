"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { AuthorHomepageConfig } from "@/data/authorHomepage";

interface AuthorWorkspaceSectionProps {
  data: AuthorHomepageConfig;
}

export default function AuthorWorkspaceSection({
  data,
}: AuthorWorkspaceSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const workspaceColRef = useRef<HTMLDivElement>(null);
  const textColRef = useRef<HTMLDivElement>(null);
  const portraitColRef = useRef<HTMLDivElement>(null);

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
        // Coordinated ScrollTrigger timeline for visual rhythm
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 96%",
            toggleActions: "play none none none",
          },
        });

        // Workspace image reveal (Col 1)
        tl.fromTo(
          workspaceColRef.current,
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

        // Biography text elements reveal (Col 2)
        tl.fromTo(
          ".bio-text-element",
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

        // Author portrait reveal (Col 3)
        tl.fromTo(
          portraitColRef.current,
          {
            opacity: 0,
            y: 12,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full py-10 sm:py-14 md:py-20 bg-[var(--color-bg)] border-t border-[var(--color-border)]"
      aria-label="Author and Workspace"
    >
      <div className="editorial-container">
        {/* Asymmetric 3-Column Composition:
            Col 1 (Workspace): md:col-span-4 lg:col-span-4
            Col 2 (Biography): md:col-span-4 lg:col-span-4 with left margin pushing closer to portrait
            Col 3 (Portrait): md:col-span-4 lg:col-span-4
        */}
        <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-6 lg:gap-8 items-start">
          {/* Column 1: Workspace & Research Pinboard */}
          <div
            ref={workspaceColRef}
            className="md:col-span-4 order-2 md:order-1 will-change-transform flex flex-col items-center md:items-start"
          >
            <div className="relative w-full max-w-[260px] sm:max-w-[270px] md:max-w-[290px] lg:max-w-[305px] aspect-[3/4] overflow-hidden bg-[var(--color-bg-muted)] shadow-[0_10px_28px_rgba(28,27,26,0.06)] group rounded-xs">
              <Image
                src={data.workspaceImage.src}
                alt={data.workspaceImage.alt}
                fill
                sizes="(max-width: 640px) 260px, (max-width: 1024px) 290px, 305px"
                loading="lazy"
                className="object-cover object-center transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.015]"
              />
            </div>
            {/* Small caption styled consistently with small book captions */}
            <div
              className="image-caption-gap mt-3.5 w-full max-w-[260px] sm:max-w-[270px] md:max-w-[290px] lg:max-w-[305px] text-center md:text-left"
              style={{ marginTop: "var(--spacing-image-to-caption, 14px)" }}
            >
              <p
                className="book-cover-title font-[family-name:var(--font-serif-body)] font-normal leading-[1.35] text-[var(--color-text-secondary)] tracking-normal m-0"
                style={{
                  margin: 0,
                  wordBreak: "normal",
                  overflowWrap: "break-word",
                  hyphens: "none",
                }}
              >
                Workspace, New Delhi
              </p>
            </div>
          </div>

          {/* Column 2: Biography & Editorial Focus */}
          <div
            ref={textColRef}
            className="md:col-span-4 order-3 md:order-2 flex flex-col justify-center text-left md:items-end md:self-center"
          >
            <div className="author-bio-container flex flex-col items-end">
              <p
                id="author-section-title"
                className="bio-text-element font-[family-name:var(--font-serif-body)] text-[22.6px] md:text-[18.5px] lg:text-[21px] xl:text-[22.6px] leading-[31px] md:leading-[26px] lg:leading-[29px] xl:leading-[31px] [font-variant-numeric:oldstyle-nums] text-[var(--color-text-secondary)] text-right m-0 mb-5"
                style={{ textAlign: "right" }}
              >
                {data.leadParagraph}
              </p>

              {/* Link to full About page */}
              <div className="bio-text-element w-full flex justify-end">
                <Link
                  href={data.link.href}
                  className="group inline-flex items-center gap-2 text-[13px] font-[family-name:var(--font-serif-body)] tracking-wider font-medium hover:text-[var(--color-accent-mustard)] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-accent-mustard)] no-underline"
                >
                  <span>{data.link.label}</span>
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

          {/* Column 3: Author Portrait */}
          <div
            ref={portraitColRef}
            className="md:col-span-4 order-1 md:order-3 will-change-transform flex justify-center md:justify-end"
          >
            <div className="relative w-full max-w-[260px] sm:max-w-[270px] md:max-w-[290px] lg:max-w-[305px] aspect-[3/4] overflow-hidden bg-[var(--color-bg-muted)] shadow-[0_10px_28px_rgba(28,27,26,0.06)] group rounded-xs">
              <Image
                src={data.authorPortrait.src}
                alt={data.authorPortrait.alt}
                fill
                sizes="(max-width: 640px) 260px, (max-width: 1024px) 290px, 305px"
                loading="lazy"
                className="object-cover object-top transition-transform duration-700 ease-[var(--ease-editorial)] group-hover:scale-[1.015]"
              />
            </div>
          </div>
        </div>

        {/* Discreet Back to Top Arrow */}
        <div className="mt-12 md:mt-16 flex justify-center">
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="group p-2.5 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-accent-mustard)] rounded-xs cursor-pointer"
          >
            <svg
              className="w-4 h-4 transition-transform duration-300 group-hover:-translate-y-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth="1.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.5 15.75l7.5-7.5 7.5 7.5"
              />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
