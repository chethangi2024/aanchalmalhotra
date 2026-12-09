"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LightboxItem } from "@/data/types";

export interface GalleryLightboxProps {
  isOpen: boolean;
  items: LightboxItem[];
  currentIndex: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

/**
 * Normalizes a local `/images/...` path to decoded raw segments so we never double-encode.
 */
export function normalizeLocalAssetPath(src: string): string {
  if (!src || !src.startsWith("/")) return src;
  return src
    .split("/")
    .map((segment, idx) => {
      if (idx === 0 || !segment) return "";
      try {
        return decodeURIComponent(segment);
      } catch {
        return segment;
      }
    })
    .join("/");
}

/**
 * Strictly RFC-3986 percent-encodes each path segment (spaces, double spaces, commas, accented UTF-8).
 */
export function encodeStaticAssetUrl(src: string): string {
  if (!src || !src.startsWith("/") || src.startsWith("/_next/")) return src;
  const normalized = normalizeLocalAssetPath(src);
  return normalized
    .split("/")
    .map((segment, idx) => (idx === 0 ? "" : encodeURIComponent(segment)))
    .join("/");
}

/**
 * Returns the Next.js WebP-optimized slideshow URL for fast delivery (shrinks 1.7MB PNGs to ~115KB),
 * matching configured `deviceSizes` (1200) and default quality (75).
 */
export function getOptimizedSlideshowUrl(src: string): string {
  if (!src || !src.startsWith("/") || src.startsWith("/_next/")) return src;
  const normalized = normalizeLocalAssetPath(src);
  return `/_next/image?url=${encodeURIComponent(normalized)}&w=1200&q=75`;
}

function renderFormattedCaption(text: string) {
  const parts = text.split(/(\*[^*]+\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={index} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}

export default function GalleryLightbox({
  isOpen,
  items,
  currentIndex,
  onClose,
  onPrev,
  onNext,
}: GalleryLightboxProps) {
  // Retain preloaded Image objects in memory so JS GC never aborts in-flight requests
  // and forward/backward navigation stays warm in memory cache.
  const preloadCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());

  // Track per-slide fallback/retry state: 0 = optimized WebP URL, 1 = direct static CDN fallback, 2 = direct static cache-bust retry
  const [fallbackStageBySrc, setFallbackStageBySrc] = useState<Record<string, number>>({});
  const [loadedUrlMap, setLoadedUrlMap] = useState<Record<string, boolean>>({});

  const safeIndex = items.length > 0 ? ((currentIndex % items.length) + items.length) % items.length : 0;
  const currentItem = items[safeIndex];

  const resolveSlideUrl = useCallback(
    (rawSrc: string, stage: number): string => {
      if (!rawSrc) return "";
      if (!rawSrc.startsWith("/") || rawSrc.startsWith("/_next/")) {
        return stage > 0 ? `${rawSrc}${rawSrc.includes("?") ? "&" : "?"}retry=${stage}` : rawSrc;
      }
      if (stage === 0) {
        return getOptimizedSlideshowUrl(rawSrc);
      }
      const directUrl = encodeStaticAssetUrl(rawSrc);
      return stage >= 2 ? `${directUrl}?retry=${stage}` : directUrl;
    },
    []
  );

  const currentStage = currentItem ? fallbackStageBySrc[currentItem.src] ?? 0 : 0;
  const resolvedCurrentUrl = currentItem ? resolveSlideUrl(currentItem.src, currentStage) : "";
  const isCurrentLoaded = resolvedCurrentUrl ? Boolean(loadedUrlMap[resolvedCurrentUrl]) : false;

  const markUrlLoaded = useCallback((url: string) => {
    if (!url) return;
    setLoadedUrlMap((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  }, []);

  // Callback ref checks synchronous cache completion so preloaded slides show in 0ms without flicker
  const handleImgRef = useCallback(
    (node: HTMLImageElement | null) => {
      if (node && node.complete && node.naturalWidth > 0 && resolvedCurrentUrl) {
        markUrlLoaded(resolvedCurrentUrl);
      }
    },
    [resolvedCurrentUrl, markUrlLoaded]
  );

  const handleImageError = useCallback(() => {
    if (!currentItem) return;
    const rawSrc = currentItem.src;
    setFallbackStageBySrc((prev) => {
      const curr = prev[rawSrc] ?? 0;
      if (curr >= 2) return prev;
      return { ...prev, [rawSrc]: curr + 1 };
    });
  }, [currentItem]);

  useEffect(() => {
    if (!isOpen || items.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, items.length, onClose, onPrev, onNext]);

  // Bidirectional sliding-window preloader (±4 slides, prioritized nearest-first) with persistent ref retention
  useEffect(() => {
    if (!isOpen || items.length <= 1 || typeof window === "undefined") return;

    const cache = preloadCacheRef.current;
    const offsets = [1, -1, 2, -2, 3, -3, 4, -4];

    offsets.forEach((offset) => {
      const idx = (safeIndex + offset + items.length * 4) % items.length;
      const rawSrc = items[idx]?.src;
      if (!rawSrc) return;

      const stage = fallbackStageBySrc[rawSrc] ?? 0;
      const targetUrl = resolveSlideUrl(rawSrc, stage);
      if (!targetUrl || cache.has(targetUrl)) return;

      const preloadImg = new window.Image();
      preloadImg.decoding = "async";
      preloadImg.onload = () => {
        markUrlLoaded(targetUrl);
      };
      preloadImg.onerror = () => {
        cache.delete(targetUrl);
        // Pre-warm direct static fallback if optimized endpoint fails for a neighbor slide
        const directFallback = encodeStaticAssetUrl(rawSrc);
        if (directFallback && !cache.has(directFallback)) {
          const fallbackImg = new window.Image();
          fallbackImg.decoding = "async";
          fallbackImg.onload = () => markUrlLoaded(directFallback);
          fallbackImg.src = directFallback;
          cache.set(directFallback, fallbackImg);
        }
        setFallbackStageBySrc((prev) => {
          const curr = prev[rawSrc] ?? 0;
          return curr < 1 ? { ...prev, [rawSrc]: 1 } : prev;
        });
      };
      preloadImg.src = targetUrl;
      cache.set(targetUrl, preloadImg);
    });
  }, [isOpen, safeIndex, items, fallbackStageBySrc, resolveSlideUrl, markUrlLoaded]);

  if (!isOpen || items.length === 0 || !currentItem) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Enlarged gallery view"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-xs p-4 sm:p-6 md:p-10 select-none animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* Top Actions: Image counter in top-left & Simple × close control in top-right */}
      <div className="absolute top-4 sm:top-6 left-4 sm:left-8 right-4 sm:right-8 flex items-center justify-between z-20 text-white/80 font-[family-name:var(--font-serif-body)]">
        <span
          className="text-[17px] sm:text-[19px] tracking-[0.1em] uppercase font-[family-name:var(--font-serif-body)]"
          style={{ fontFamily: "var(--font-serif-body)" }}
        >
          {safeIndex + 1} / {items.length}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="p-2 text-white/80 hover:text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-white bg-transparent border-none"
          aria-label="Close enlarged view"
        >
          <svg
            className="w-7 h-7 sm:w-8 sm:h-8"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      {/* Navigation: Previous Arrow Control */}
      {items.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 p-2 sm:p-3 text-white/70 hover:text-white bg-black/30 hover:bg-black/60 rounded-full transition-colors z-20 cursor-pointer focus:outline-none focus:ring-1 focus:ring-white"
          aria-label="Previous image"
        >
          <svg
            className="w-6 h-6 sm:w-8 sm:h-8"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
      )}

      {/* Modal Content: Image + Caption */}
      <div
        className="relative max-w-4xl max-h-[85vh] w-full px-9 sm:px-14 md:px-16 flex flex-col items-center justify-center z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative w-full min-h-[180px] max-h-[58vh] sm:max-h-[66vh] md:max-h-[72vh] flex items-center justify-center">
          {!isCurrentLoaded && (
            <div
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
              aria-hidden="true"
            >
              <span className="w-7 h-7 rounded-full border-2 border-white/25 border-t-white/80 animate-spin" />
            </div>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {currentItem.rotation === 90 ? (
            <div
              className={`relative max-w-full overflow-hidden shadow-2xl rounded-xs bg-[#1A1918] transition-opacity duration-150 ${
                isCurrentLoaded ? "opacity-100" : "opacity-0"
              }`}
            >
              {/* Intrinsic 3:4 portrait sizer matching 1350x1800 rotated bounds across all viewports */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1350' height='1800' viewBox='0 0 1350 1800'/%3E"
                alt=""
                width={1350}
                height={1800}
                aria-hidden="true"
                className="block max-h-[58vh] sm:max-h-[66vh] md:max-h-[72vh] max-w-full w-auto h-auto pointer-events-none opacity-0 select-none"
              />
              <div
                className="absolute"
                style={{
                  top: "50%",
                  left: "50%",
                  width: "calc(100% * 4 / 3)",
                  height: "75%",
                  transform: "translate(-50%, -50%) rotate(90deg)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={resolvedCurrentUrl}
                  ref={handleImgRef}
                  src={resolvedCurrentUrl}
                  alt={currentItem.alt}
                  draggable={false}
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  onLoad={() => markUrlLoaded(resolvedCurrentUrl)}
                  onError={handleImageError}
                  className="w-full h-full object-contain block"
                />
              </div>
            </div>
          ) : (
            <img
              key={resolvedCurrentUrl}
              ref={handleImgRef}
              src={resolvedCurrentUrl}
              alt={currentItem.alt}
              draggable={false}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              onLoad={() => markUrlLoaded(resolvedCurrentUrl)}
              onError={handleImageError}
              className={`max-h-[58vh] sm:max-h-[66vh] md:max-h-[72vh] max-w-full object-contain shadow-2xl rounded-xs bg-[#1A1918] transition-opacity duration-150 ${
                isCurrentLoaded ? "opacity-100" : "opacity-0"
              }`}
            />
          )}
        </div>
        {currentItem.caption && (
          <div
            className="image-caption-gap w-full max-h-[24vh] overflow-y-auto px-1 flex justify-center text-center"
            style={{ marginTop: "var(--spacing-image-to-caption, 14px)" }}
          >
            <p
              className="max-w-2xl text-center text-[15px] sm:text-[18px] md:text-[20px] font-[family-name:var(--font-serif-body)] font-normal leading-[1.35] m-0 whitespace-pre-line"
              style={{
                color: "#FFFFFF",
                marginTop: 0,
                marginBottom: 0,
              }}
            >
              {renderFormattedCaption(currentItem.caption)}
            </p>
          </div>
        )}
      </div>

      {/* Navigation: Next Arrow Control */}
      {items.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 p-2 sm:p-3 text-white/70 hover:text-white bg-black/30 hover:bg-black/60 rounded-full transition-colors z-20 cursor-pointer focus:outline-none focus:ring-1 focus:ring-white"
          aria-label="Next image"
        >
          <svg
            className="w-6 h-6 sm:w-8 sm:h-8"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      )}
    </div>
  );
}
