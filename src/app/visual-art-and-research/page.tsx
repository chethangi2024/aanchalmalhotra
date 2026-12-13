import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { visualArtProjects } from "@/data/visualArtData";
import JsonLd from "@/components/seo/JsonLd";
import SectionReveal from "@/components/ui/SectionReveal";
import { createPageMetadata, getBreadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Visual Art & Research | Aanchal Malhotra",
  description:
    "Visual art, printmaking, material memory archives, and research projects by Aanchal Malhotra.",
  path: "/visual-art-and-research",
});

export default function VisualArtAndResearchPage() {
  return (
    <div className="w-full pt-10 md:pt-14 pb-20 md:pb-28 bg-[var(--color-bg)]">
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Visual Art & Research", path: "/visual-art-and-research" },
        ])}
      />
      <div className="editorial-container">
        <div className="w-full font-[family-name:var(--font-serif-body)]">
          {/* Header */}
          <div className="text-center mb-12 md:mb-16">
            <h1
              style={{
                fontSize: "24px",
                letterSpacing: "0.2em",
                fontWeight: 400,
              }}
              className="text-[#222222] uppercase leading-tight m-0 font-normal font-[family-name:var(--font-serif-display)]"
            >
              VISUAL ART &amp; RESEARCH
            </h1>
          </div>

          {/* Understated Image-Led Project Index (Inspired by Edmund de Waal's "Making") */}
          <SectionReveal staggerSelector="[data-reveal-item]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {visualArtProjects.map((project, idx) => (
              <Link
                key={project.id}
                href={project.href}
                data-reveal-item
                className="group block text-left transition-transform duration-300"
              >
                {/* Thumbnail */}
                <div className="relative w-full aspect-[4/3] overflow-hidden bg-[var(--color-bg-elevated)] border border-[var(--color-border-subtle)] shadow-[0_2px_12px_rgba(28,27,26,0.04)] group-hover:shadow-[0_6px_20px_rgba(28,27,26,0.08)] transition-all duration-300">
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    priority={idx === 0}
                    loading="eager"
                    sizes="(max-width: 768px) 90vw, 33vw"
                    className="object-cover group-hover:scale-[1.02] transition-transform duration-500 ease-out"
                  />
                </div>

                {/* Project Metadata */}
                <div className="image-caption-gap mt-3.5">
                  <h2
                    style={{ fontSize: "20px" }}
                    className="text-[20px] font-normal text-[var(--color-text-primary)] leading-snug group-hover:text-[var(--color-accent-mustard)] transition-colors"
                  >
                    {project.title}
                  </h2>
                  <p className="text-[13.5px] sm:text-[14.5px] text-[var(--color-text-secondary)] italic mt-1 leading-normal [font-variant-numeric:oldstyle-nums]">
                    {project.subtitle}
                  </p>
                </div>
              </Link>
            ))}
          </div>
          </SectionReveal>
        </div>
      </div>
    </div>
  );
}
