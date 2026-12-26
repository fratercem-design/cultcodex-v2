import type { Metadata } from "next";

export const metadata: Metadata = {
    alternates: { canonical: "/tarot" },
    title: "Free Tarot Readings — CultCodex",
    description:
          "Draw a free card from the Cult of Psyche tarot. 80 painted cards, one, three or five at a time, with no account needed.",
    openGraph: {
          title: "Free Tarot Readings",
          description:
                  "Draw a free card from the Cult of Psyche tarot. 80 painted cards, no account needed.",
    },
    twitter: {
          card: "summary_large_image",
          title: "Free Tarot Readings",
          description:
                  "Draw a free card from the Cult of Psyche tarot. 80 painted cards, no account needed.",
    },
};

export default function TarotLayout({ children }: { children: React.ReactNode }) {
    return children;
}
