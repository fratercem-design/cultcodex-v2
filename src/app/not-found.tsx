"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { SecretSigil } from "@/components/cards/codex/secret-sigil";

const lostTransmissions = [
  "The Oracle saw this coming... but said nothing.",
  "Even the cards couldn't predict this dead end.",
  "This panel was gonged before it even started.",
  "The cat walked across the keyboard and deleted this page.",
  "This transmission was intercepted by a rogue mod.",
  "The Trollipedia has no entry for this URL.",
];

export default function NotFound() {
  const [quote, setQuote] = useState(lostTransmissions[0]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuote(lostTransmissions[Math.floor(Math.random() * lostTransmissions.length)]);
  }, []);

  return (
    <div className="mx-auto grid max-w-7xl items-center gap-x-16 gap-y-10 px-5 pb-24 pt-14 lg:grid-cols-2">
      <div>
      <h1 className="heading-1">Lost in the void</h1>
      <p className="mt-6 max-w-[54ch] text-xl leading-normal">
        This page does not exist. Perhaps it never did. Perhaps it existed too much.
      </p>
      <p className="mt-3 text-lg text-ink-2">&ldquo;{quote}&rdquo;</p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/search" className="press-btn bg-press-ink text-white hover:bg-press-blue">
          Search the archive
        </Link>
        <Link href="/episodes" className="press-btn border-2 border-ink text-ink hover:bg-press-pale">
          Browse episodes
        </Link>
      </div>

      {/* Easter egg hint */}
      <p className="mt-12 font-mono text-[12px] text-text-muted">
        Psst... have you tried /oracle?
      </p>

      {/* Codex secret: "Where the map runs out, something was left behind." */}
      <SecretSigil code="lost-page-404" glyph="⌖" label="⌖" className="mt-6 text-accent-gold-text" />
      </div>
      <Image
        src="/images/art/moon-rings.webp"
        alt="Woodcut print: a robed figure floats up toward a gold star through rings of moon phases."
        width={1600}
        height={1600}
        sizes="(max-width: 1024px) 100vw, 600px"
        className="h-auto w-full rounded-[20px]"
      />
    </div>
  );
}
