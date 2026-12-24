"use client";

import Link from "next/link";
import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { formatSeconds } from "@/lib/format/duration";
import type { TranscriptBlock } from "@/lib/transcript/group-segments";

type SignalClass = "signal" | "noise" | "neutral";
type FilterMode = "all" | "signal" | "highlighted";

interface TranscriptViewerProps {
  /**
   * Paragraph-sized blocks, grouped on the server. Raw caption cues average
   * ~31 characters, so rendering one row per cue costs ~10x the DOM for the
   * same words; see lib/transcript/group-segments.
   */
  blocks: TranscriptBlock[];
  hasVideoEmbed?: boolean;
  initialSearchQuery?: string;
  initialTimestamp?: number;
  signalMap?: Record<string, SignalClass>;
  episodeSlug?: string;
}

export function TranscriptViewer({
  blocks,
  hasVideoEmbed,
  initialSearchQuery,
  initialTimestamp,
  signalMap,
  episodeSlug,
}: TranscriptViewerProps) {
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery ?? "");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sharedId, setSharedId] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<FilterMode>("all");

  const hasSignalData = signalMap && Object.keys(signalMap).length > 0;
  const segmentRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  // A block covers several cues, so it counts as signal if any cue in it does.
  const classifyBlock = useCallback(
    (block: TranscriptBlock): SignalClass => {
      if (!signalMap) return "neutral";
      let sawNoise = false;
      for (const start of block.cueStarts) {
        const cls = signalMap[String(start)];
        if (cls === "signal") return "signal";
        if (cls === "noise") sawNoise = true;
      }
      return sawNoise ? "noise" : "neutral";
    },
    [signalMap]
  );

  // Filter blocks by search and signal mode
  const filtered = useMemo(() => {
    let result = blocks;

    // Signal filter
    if (filterMode === "signal" && signalMap) {
      result = result.filter((b) => classifyBlock(b) === "signal");
    }

    // Text search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (b) =>
          b.text.toLowerCase().includes(q) ||
          (b.speakerLabel && b.speakerLabel.toLowerCase().includes(q))
      );
    }

    return result;
  }, [blocks, searchQuery, filterMode, signalMap, classifyBlock]);

  // Scroll to initial timestamp
  useEffect(() => {
    if (initialTimestamp != null) {
      const idx = blocks.findIndex(
        (b) => b.startSeconds <= initialTimestamp && b.endSeconds > initialTimestamp
      );
      if (idx >= 0) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setActiveIndex(idx);
        setTimeout(() => {
          segmentRefs.current.get(idx)?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 100);
      }
    }
  }, [initialTimestamp, blocks]);

  function seekTo(seconds: number) {
    // YouTube or Rumble: both players take ?start= and autoplay.
    const iframe = document.querySelector<HTMLIFrameElement>(
      'iframe[src*="youtube-nocookie.com"], iframe[src*="rumble.com/embed"]'
    );
    if (iframe) {
      const baseUrl = iframe.src.split("?")[0];
      // Clamp to a sane range so a malformed DB value can never build a
      // pathological URL (e.g. NaN, negatives, or huge numbers).
      const safeSeconds = Number.isFinite(seconds) && seconds >= 0 ? Math.floor(seconds) : 0;
      iframe.src = `${baseUrl}?start=${safeSeconds}&autoplay=1`;
    }
  }

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = Math.min(prev + 1, filtered.length - 1);
          segmentRefs.current.get(next)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
          return next;
        });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = Math.max(prev - 1, 0);
          segmentRefs.current.get(next)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
          return next;
        });
      } else if (e.key === "Enter" && activeIndex >= 0 && hasVideoEmbed) {
        e.preventDefault();
        const seg = filtered[activeIndex];
        if (seg) seekTo(seg.startSeconds);
      }
    },
    [activeIndex, filtered, hasVideoEmbed]
  );

  async function copySegment(seg: TranscriptBlock) {
    const text = `[${formatSeconds(seg.startSeconds)}]${seg.speakerLabel ? ` ${seg.speakerLabel}:` : ""} ${seg.text}`;
    await navigator.clipboard.writeText(text);
    setCopiedId(seg.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  // Share a deep link straight to this moment — the growth loop. The ?t= param
  // scrolls a new visitor to this exact line. Uses the Web Share sheet on
  // mobile, clipboard everywhere else.
  async function shareSegment(seg: TranscriptBlock) {
    if (!episodeSlug) return;
    const t = Math.floor(seg.startSeconds);
    const url = `${window.location.origin}/episodes/${episodeSlug}?t=${t}`;
    const shareText = `"${seg.text.slice(0, 140)}${seg.text.length > 140 ? "…" : ""}" — from the Cult of Psyche archive`;
    try {
      if (navigator.share) { await navigator.share({ title: "Cult of Psyche", text: shareText, url }); }
      else { await navigator.clipboard.writeText(url); }
    } catch { /* user dismissed share sheet */ }
    setSharedId(seg.id);
    setTimeout(() => setSharedId(null), 2000);
  }

  function highlightText(text: string, query: string) {
    if (!query.trim()) return text;
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(${escaped})`, "gi");
    const parts = text.split(regex);
    return parts.map((part, i) =>
      regex.test(part) ? (
        <mark key={i} className="bg-press-yellow px-0.5 text-press-ink">
          {part}
        </mark>
      ) : (
        <span key={i}>{part}</span>
      )
    );
  }

  return (
    <div onKeyDown={handleKeyDown} tabIndex={0}>
      <label className="grid gap-2 text-[17px] font-bold">
        Find in this episode
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setActiveIndex(-1);
          }}
          className="press-field h-14 w-full text-lg"
        />
      </label>

      {/* Signal/Noise filter bar */}
      {hasSignalData && (
        <div role="group" aria-label="Filter" className="mt-3 flex flex-wrap items-center gap-x-5">
          {(["all", "signal", "highlighted"] as FilterMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFilterMode(mode)}
              aria-pressed={filterMode === mode}
              className="min-h-11 text-[17px] font-semibold decoration-press-red decoration-3 underline-offset-8 hover:text-evidence aria-pressed:underline"
            >
              {mode === "all" ? "Everything" : mode === "signal" ? "Signal only" : "Highlight signal"}
            </button>
          ))}
        </div>
      )}

      <p role="status" className="mt-2 min-h-6 text-base text-ink-2">
        {(searchQuery.trim() || filterMode === "signal") &&
          `${filtered.length.toLocaleString("en-US")} of ${blocks.length.toLocaleString("en-US")} passages`}
      </p>

      {/* Segment list */}
      <div className="mt-2 max-h-[680px] overflow-y-auto border-t-3 border-ink">
        {filtered.map((seg, idx) => {
          const isActive = idx === activeIndex;
          const signalClass = classifyBlock(seg);
          const showHighlight = filterMode === "highlighted" && hasSignalData;

          const tone = isActive
            ? "bg-[#fbe38d] text-press-ink"
            : showHighlight && signalClass === "signal"
              ? "bg-press-pale text-press-ink"
              : showHighlight && signalClass === "noise"
                ? "opacity-60"
                : "";

          return (
            <div
              key={seg.id}
              ref={(el) => {
                if (el) segmentRefs.current.set(idx, el);
              }}
              className={`flex gap-4 border-b border-line px-2 py-4 ${tone}`}
              onClick={() => setActiveIndex(idx)}
            >
              {/* Timestamp */}
              {hasVideoEmbed ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    seekTo(seg.startSeconds);
                  }}
                  className="-my-2 min-h-11 w-17 shrink-0 self-start text-left text-[17px] font-bold underline underline-offset-4 hover:text-evidence"
                  title={`Jump to ${formatSeconds(seg.startSeconds)}`}
                >
                  {formatSeconds(seg.startSeconds)}
                </button>
              ) : (
                <span className="w-17 shrink-0 text-[17px] font-bold">{formatSeconds(seg.startSeconds)}</span>
              )}

              {/* Content */}
              <div className="min-w-0 flex-1">
                <p className="text-lg leading-relaxed">
                  {seg.speakerLabel && <strong>{seg.speakerLabel}: </strong>}
                  {searchQuery ? highlightText(seg.text, searchQuery) : seg.text}
                </p>
                {isActive && (
                  <div className="mt-1 flex gap-5 text-base font-semibold">
                    {episodeSlug && (
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); shareSegment(seg); }}
                        className="min-h-11 underline underline-offset-4"
                      >
                        {sharedId === seg.id ? "Link copied" : "Share this moment"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); copySegment(seg); }}
                      className="min-h-11 underline underline-offset-4"
                    >
                      {copiedId === seg.id ? "Copied" : "Copy text"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && searchQuery && (
          <p className="py-5 text-lg">
            No one says that in this episode.{" "}
            <Link href={`/search?q=${encodeURIComponent(searchQuery.trim())}`} className="press-link font-semibold">
              Search every episode
            </Link>
          </p>
        )}
      </div>

      <p className="mt-3 text-base text-ink-2">
        Select a passage to share or copy it. Arrow keys move between passages{hasVideoEmbed ? ", and Enter plays one" : ""}.
      </p>
    </div>
  );
}
