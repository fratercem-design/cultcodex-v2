"use client";

import { useState } from "react";
import Image from "next/image";
import { OracleConsole } from "@/components/oracle/oracle-console";

const IDEAS = [
  "What patterns show up when a panel turns hostile?",
  "How do recurring guests change across appearances?",
  "What does the archive say about manipulation tactics?",
  "Which episodes mark a real turning point for a guest?",
  "What archetypes keep recurring across the archive?",
];

interface OracleRoomProps {
  /** Between the title and the question box. */
  intro: React.ReactNode;
  /** Under the question box. */
  terms?: React.ReactNode;
  /** Beside the starter questions. */
  aside: React.ReactNode;
}

/** The Oracle's card, the question box, and starter questions that fill it. */
export function OracleRoom({ intro, terms, aside }: OracleRoomProps) {
  const [idea, setIdea] = useState({ text: "", nonce: 0 });

  return (
    <>
      <section className="on-dark bg-press-ink text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-start gap-x-18 gap-y-12 px-5 pb-22 pt-16">
          <Image
            src="/images/art/priestess.webp"
            alt="Woodcut print: a veiled high priestess holds a glowing scroll between a black pillar and a white pillar, under a moon split in two."
            width={1344}
            height={1792}
            sizes="(max-width: 640px) 240px, 420px"
            priority
            className="mx-auto block h-auto w-full max-w-[420px] rounded-[20px] max-sm:max-w-[240px]"
          />
          <div className="min-w-0 flex-1 basis-[520px] space-y-6 max-sm:basis-full">
            <h1 className="heading-1">Ask the Oracle</h1>
            {intro}
            <div id="divine" className="scroll-mt-6">
              <OracleConsole prefillQuestion={idea.text} prefillNonce={idea.nonce} />
            </div>
            {terms}
          </div>
        </div>
      </section>

      <div className="mx-auto flex max-w-7xl flex-wrap gap-x-18 gap-y-14 px-5 py-20">
        <section aria-labelledby="ideas-heading" className="min-w-0 flex-[2] basis-[520px] max-sm:basis-full">
          <h2 id="ideas-heading" className="text-[52px]">
            Start with one of these
          </h2>
          <ul className="mt-5 border-t-3 border-ink">
            {IDEAS.map((text) => (
              <li key={text}>
                <button
                  type="button"
                  onClick={() => setIdea((prev) => ({ text, nonce: prev.nonce + 1 }))}
                  className="w-full border-b border-line-strong py-4 text-left text-[22px] font-semibold leading-tight hover:text-evidence"
                >
                  {text}
                </button>
              </li>
            ))}
          </ul>
        </section>
        <div className="flex-1 basis-80">{aside}</div>
      </div>
    </>
  );
}
