import { createFileRoute } from "@tanstack/react-router";
import { Game } from "@/components/game/Game";

const TITLE = "Render Detective: which React components re-render?";
const DESCRIPTION =
  "Eight short cases for React developers. Mark the components you think re-render, run the case, and real React gives the verdict.";
const URL = "https://render-detective.sahilsiddiqui.xyz/";
const IMAGE = `${URL}og.png`;
const IMAGE_ALT =
  "Render Detective: a component tree with numbered yellow evidence markers, beside the question Which components re-render?";

/** Tells search engines and AI assistants what this is and who made it. */
const STRUCTURED_DATA = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Render Detective",
  description: DESCRIPTION,
  url: URL,
  image: IMAGE,
  applicationCategory: "GameApplication",
  operatingSystem: "Any",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  sameAs: "https://github.com/funnyBonesWare/render-detective",
  author: {
    "@type": "Person",
    "@id": "https://sahilsiddiqui.xyz/#person",
    name: "Sahil Siddiqui",
    jobTitle: "Senior Frontend Developer",
    url: "https://sahilsiddiqui.xyz/",
  },
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
      { property: "og:image", content: IMAGE },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: IMAGE_ALT },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: IMAGE },
      { name: "twitter:image:alt", content: IMAGE_ALT },
    ],
    links: [{ rel: "canonical", href: URL }],
    scripts: [{ type: "application/ld+json", children: STRUCTURED_DATA }],
  }),
  component: Index,
});

function Index() {
  return <Game />;
}
