"use client";

import { useEffect, useRef } from "react";

interface SectionRevealProps {
  children: React.ReactNode;
  className?: string;
  /** Optional CSS selector for staggered child reveals matching the homepage timeline */
  staggerSelector?: string;
  /** Skip animating primary above-the-fold content to protect LCP */
  aboveFold?: boolean;
}

/**
 * Reusable GSAP + ScrollTrigger reveal replicating the homepage editorial rhythm
 * from FeaturedBookSpotlight.tsx and AuthorWorkspaceSection.tsx:
 * - start: "top 96%", toggleActions: "play none none none"
 * - primary block: opacity 0 -> 1, y 12 -> 0, duration 0.45s, power2.out
 * - staggered items: opacity 0 -> 1, y 10 -> 0, duration 0.45s, stagger 0.06s, power2.out
 *
 * Elements already visible in the initial viewport are left untouched at opacity: 1
 * to prevent hydration flashes or delayed above-the-fold visibility.
 */
export default function SectionReveal({
  children,
  className,
  staggerSelector,
  aboveFold = false,
}: SectionRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (aboveFold || !containerRef.current) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const el = containerRef.current;

    // Leave elements already in the initial viewport visible immediately
    // so hydration never causes a flash or delays LCP content.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
      return;
    }

    let cancelled = false;
    let ctx: { revert: () => void } | undefined;

    import("@/lib/animations").then(({ registerGSAP, gsap }) => {
      if (cancelled || !containerRef.current) return;

      // Re-check in case the user already scrolled past before chunk loaded
      if (containerRef.current.getBoundingClientRect().top < window.innerHeight * 0.92) {
        return;
      }

      registerGSAP();

      ctx = gsap.context(() => {
        const target = containerRef.current!;

        if (staggerSelector) {
          const items = gsap.utils.toArray<HTMLElement>(staggerSelector, target);
          if (items.length > 0) {
            gsap.fromTo(
              items,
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
                scrollTrigger: {
                  trigger: target,
                  start: "top 96%",
                  toggleActions: "play none none none",
                },
              }
            );
            return;
          }
        }

        gsap.fromTo(
          target,
          {
            opacity: 0,
            y: 12,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: "power2.out",
            scrollTrigger: {
              trigger: target,
              start: "top 96%",
              toggleActions: "play none none none",
            },
          }
        );
      }, containerRef);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [staggerSelector, aboveFold]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
