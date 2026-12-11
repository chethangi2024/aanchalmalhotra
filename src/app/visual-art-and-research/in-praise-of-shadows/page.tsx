import type { Metadata } from "next";
import InPraiseOfShadowsClient from "@/components/visual-art/InPraiseOfShadowsClient";
import JsonLd from "@/components/seo/JsonLd";
import { createPageMetadata, getBreadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "In Praise of Shadows | Aanchal Malhotra",
  description:
    "Limited edition intaglio on copper after Jun'ichirō Tanizaki, 2014, by Aanchal Malhotra.",
  path: "/visual-art-and-research/in-praise-of-shadows",
  type: "article",
});

export default function InPraiseOfShadowsPage() {
  return (
    <>
      <JsonLd
        data={getBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Visual Art & Research", path: "/visual-art-and-research" },
          {
            name: "In Praise of Shadows",
            path: "/visual-art-and-research/in-praise-of-shadows",
          },
        ])}
      />
      <InPraiseOfShadowsClient />
    </>
  );
}
