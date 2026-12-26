"use client";

import { useState } from "react";
import Link from "next/link";
import { tarotArtUrl } from "@/lib/cards/tarot-art";
import { cardTitle } from "@/lib/cards/card-title";

interface DrawnCard {
  slug: string;
  title: string;
  subtitle: string;
  flavourText: string;
  artSvg: string;
}

const TURN_MS = 600;
const FACE = "absolute inset-0 h-full w-full rounded-2xl object-cover [backface-visibility:hidden]";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const artOf = (card: DrawnCard) =>
  tarotArtUrl(card.slug) ?? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(card.artSvg)}`;

/** Load the face before the card turns, so it never turns over blank. */
async function preload(src: string) {
  const img = new Image();
  img.src = src;
  await img.decode().catch(() => {});
}

/** One free card, no account needed. The hero of /tarot. */
export function DrawCard() {
  const [card, setCard] = useState<DrawnCard | null>(null);
  const [turned, setTurned] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function draw() {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    const turningBack = turned;
    setTurned(false);
    try {
      const [next] = await Promise.all([
        fetch("/api/tarot/reading?count=1").then(async (res) => {
          if (!res.ok) throw new Error("draw failed");
          const [drawn] = (await res.json()) as DrawnCard[];
          if (!drawn) throw new Error("empty draw");
          await preload(artOf(drawn));
          return drawn;
        }),
        // Let the old card finish turning face down before it changes.
        turningBack ? wait(TURN_MS) : null,
      ]);
      setCard(next);
      setTurned(true);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const shown = turned ? card : null;

  return (
    <section className="on-dark overflow-hidden bg-press-ink text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-x-16 gap-y-8 px-5 py-14 max-lg:pt-8 lg:grid-cols-[1.2fr_1fr] lg:py-20">
        <div>
          <h1 className="text-[clamp(58px,7vw,108px)] leading-[0.9]!">Draw a card.</h1>
          <div aria-live="polite" className="mt-7 min-h-32 max-lg:mt-4 lg:min-h-52">
            {shown ? (
              <>
                <h2 className="text-[44px] leading-none text-press-yellow">{cardTitle(shown.title)}</h2>
                <p className="mt-4 max-w-[52ch] text-xl leading-normal">{shown.flavourText}</p>
              </>
            ) : (
              <p className="max-w-[44ch] text-xl leading-normal text-press-pale">
                One card from the Cult of Psyche tarot. It&rsquo;s free, and you don&rsquo;t need an account. Think of
                something real, then turn it over.
              </p>
            )}
          </div>
          {failed && (
            <p role="alert" className="mt-4 text-lg font-bold">
              The card didn&rsquo;t turn. Try again.
            </p>
          )}
          <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3.5">
            <button
              type="button"
              onClick={draw}
              disabled={busy}
              className="press-btn bg-press-yellow text-press-ink hover:bg-white disabled:opacity-70"
            >
              {busy ? "Turning" : shown ? "Draw another" : "Turn it over"}
            </button>
            <Link
              href="/tarot/oracle"
              className="inline-flex min-h-11 items-center text-lg font-semibold underline underline-offset-4"
            >
              Draw three or five
            </Link>
          </p>
        </div>

        <div className="mx-auto w-full max-w-[340px] [perspective:1400px] max-lg:order-first max-lg:max-w-[190px]">
          <div
            className="relative aspect-[2/3] transition-transform motion-reduce:transition-none [transform-style:preserve-3d]"
            style={{ transform: turned ? "rotateY(180deg)" : "none", transitionDuration: `${TURN_MS}ms` }}
          >
            {/* Plain img: the face can be a data URI, and it has to be decoded before the turn. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/cards/backs/tarot.webp" alt={shown ? "" : "A tarot card, face down"} className={FACE} />
            {card && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={artOf(card)}
                alt={shown ? cardTitle(card.title) : ""}
                className={`${FACE} [transform:rotateY(180deg)]`}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
