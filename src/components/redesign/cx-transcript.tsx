"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { TranscriptBlock } from "@/lib/transcript/group-segments";
import { formatSeconds } from "@/lib/format/duration";

type SignalClass = "signal" | "noise" | "neutral";

/**
 * The transcript column from the redesign's Episode page: "Find in this
 * episode", then one row per paragraph with a timestamp that restarts the
 * player there. Every word is server-rendered (the transcript is public and
 * indexable); the find box only filters what is already on the page.
 */
export function CxTranscript({
  blocks,
  hasVideoEmbed,
  initialTimestamp,
  signalMap,
  onSeek,
}: {
  blocks: TranscriptBlock[];
  hasVideoEmbed: boolean;
  initialTimestamp?: number;
  /** Member-only Decode data: which cue starts carry signal. */
  signalMap?: Record<string, SignalClass>;
  /** Plays the page's video from a timestamp. */
  onSeek?: (seconds: number) => void;
}) {
  const [term, setTerm] = useState("");
  const [active, setActive] = useState<string | null>(null);
  const [signalOnly, setSignalOnly] = useState(false);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const hasSignal = !!signalMap && Object.keys(signalMap).length > 0;

  const isSignal = (b: TranscriptBlock) => !!signalMap && b.cueStarts.some((s) => signalMap[String(s)] === "signal");

  const lines = useMemo(() => {
    const k = term.trim().toLowerCase();
    return blocks.filter(
      (b) =>
        (!signalOnly || isSignal(b)) &&
        (!k || b.text.toLowerCase().includes(k) || (b.speakerLabel ?? "").toLowerCase().includes(k)),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocks, term, signalOnly, signalMap]);

  // ?t= from a search result or a shared link: highlight and scroll to it.
  useEffect(() => {
    if (initialTimestamp == null) return;
    const hit = blocks.find((b) => b.startSeconds <= initialTimestamp && b.endSeconds > initialTimestamp)
      ?? blocks.find((b) => b.startSeconds >= initialTimestamp);
    if (!hit) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActive(hit.id);
    const t = setTimeout(() => rowRefs.current.get(hit.id)?.scrollIntoView({ behavior: "smooth", block: "center" }), 120);
    return () => clearTimeout(t);
  }, [initialTimestamp, blocks]);

  function jump(b: TranscriptBlock) {
    setActive(b.id);
    if (hasVideoEmbed) {
      onSeek?.(b.startSeconds);
      document.getElementById("episode-player")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <label htmlFor="find" className="cx-label">Find in this episode</label>
      <input
        id="find"
        type="search"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder="A word or a name"
        className="cx-input cx-input-sm"
        autoComplete="off"
      />
      <p className="cx-small cx-muted" style={{ margin: 0 }} aria-live="polite">
        {term.trim()
          ? `${lines.length} ${lines.length === 1 ? "passage" : "passages"} mention it.`
          : hasVideoEmbed
            ? "Choose a timestamp to play the video from there."
            : `${blocks.length} passages.`}
      </p>
      {hasSignal && (
        <label className="cx-check">
          <input type="checkbox" checked={signalOnly} onChange={(e) => setSignalOnly(e.target.checked)} />
          Signal only (Decode)
        </label>
      )}
      <div className="cx-rows cx-transcript-scroll" tabIndex={0} aria-label="Transcript">
        {lines.map((b) => (
          <div
            key={b.id}
            ref={(el) => {
              if (el) rowRefs.current.set(b.id, el);
              else rowRefs.current.delete(b.id);
            }}
            className="cx-line"
            data-active={active === b.id ? "true" : undefined}
            style={hasSignal && isSignal(b) ? { boxShadow: "inset 4px 0 0 #2545c4" } : undefined}
          >
            {hasVideoEmbed ? (
              <button type="button" className="cx-line-at" onClick={() => jump(b)} aria-label={`Play from ${formatSeconds(b.startSeconds)}`}>
                {formatSeconds(b.startSeconds)}
              </button>
            ) : (
              <span className="cx-line-at" style={{ textDecoration: "none", cursor: "default" }}>{formatSeconds(b.startSeconds)}</span>
            )}
            <p>
              {b.speakerLabel ? <span className="cx-line-who">{b.speakerLabel}: </span> : null}
              {b.text}
            </p>
          </div>
        ))}
        {lines.length === 0 && (
          <p style={{ margin: 0, padding: "20px 0", fontSize: 18 }}>
            No one says that in this episode.{" "}
            <Link href={`/search?q=${encodeURIComponent(term.trim())}&type=transcripts`} style={{ fontWeight: 600, textUnderlineOffset: 4 }}>
              Search every episode
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
