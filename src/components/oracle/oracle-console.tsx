"use client";

import { useState, useRef, useEffect, useId } from "react";
import Link from "next/link";
import type { OracleCitation, OracleResponse } from "@/app/api/oracle/ask/route";
import { getTier, INITIATE_ORACLE_MONTHLY_LIMIT } from "@/lib/subscription-tiers";
import { DivinationReading } from "@/components/oracle/divination-reading";
import { ShadowOracle } from "@/components/oracle/shadow-oracle";

const initiateTier = getTier("access");

type ConsoleState = "idle" | "loading" | "answered" | "error";
type OracleMode = "ask" | "divine";

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

const BAR_COUNT = 40;
const BAR_HEIGHTS = Array.from({ length: BAR_COUNT }, (_, i) => {
  const base =
    Math.sin(i * 0.7) * 0.4 +
    Math.sin(i * 1.3) * 0.3 +
    Math.sin(i * 0.4) * 0.2 +
    0.5;
  return Math.max(0.08, Math.min(1, base));
});

// Typewriter hook — reveals text character by character
function useTypewriter(text: string, active: boolean, speed = 16) {
  const [displayed, setDisplayed] = useState("");
  const indexRef = useRef(0);

  useEffect(() => {
    if (!active || !text) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDisplayed(text);
      return;
    }
    indexRef.current = 0;
    setDisplayed("");
    const interval = setInterval(() => {
      indexRef.current++;
      setDisplayed(text.slice(0, indexRef.current));
      if (indexRef.current >= text.length) clearInterval(interval);
    }, speed);
    return () => clearInterval(interval);
  }, [text, active, speed]);

  return displayed;
}

interface OracleConsoleProps {
  /** Text to drop into the input — e.g. from a prompt-suggestion chip. */
  prefillQuestion?: string;
  /** Bump this to re-apply the same prefillQuestion again (e.g. same chip
   * clicked twice in a row) — a plain string change wouldn't re-trigger. */
  prefillNonce?: number;
}

export function OracleConsole({ prefillQuestion, prefillNonce }: OracleConsoleProps = {}) {
  const id = useId();
  const [question, setQuestion] = useState("");
  const [state, setState] = useState<ConsoleState>("idle");
  const [answer, setAnswer] = useState("");
  const [citations, setCitations] = useState<OracleCitation[]>([]);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [hasVoice, setHasVoice] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoPlayBlocked, setAutoPlayBlocked] = useState(false);
  const [gated, setGated] = useState(false);
  const [trialUsed, setTrialUsed] = useState(false);
  const [trialRemaining, setTrialRemaining] = useState<number | null>(null);
  const [captureEmail, setCaptureEmail] = useState("");
  const [captureState, setCaptureState] = useState<"idle" | "saving" | "done">("idle");
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [typewriterActive, setTypewriterActive] = useState(false);
  const [mode, setMode] = useState<OracleMode>("ask");
  const [card, setCard] = useState<OracleResponse["card"] | null>(null);

  // The Shadow Oracle's "Draw a card" link lands on #divine: switch modes.
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === "#divine") {
        setMode("divine");
        textareaRef.current?.focus({ preventScroll: true });
      }
    };
    onHash(); // deep links arrive with the hash already set
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const answerRef = useRef<HTMLDivElement | null>(null);
  const playButtonRef = useRef<HTMLButtonElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  // Readings run several hundred words; type them faster than short answers.
  const displayedAnswer = useTypewriter(answer, typewriterActive, card ? 5 : 16);

  // A prompt-suggestion chip fills the input — bump prefillNonce to
  // re-apply the same text (a plain string change wouldn't re-trigger).
  useEffect(() => {
    if (!prefillQuestion) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuestion(prefillQuestion);
    setMode("ask");
    textareaRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefillNonce]);

  // Auto-play audio when it arrives; detect browser block
  useEffect(() => {
    if (audioBase64 && state === "answered") {
      const src = `data:audio/mpeg;base64,${audioBase64}`;
      const audio = new Audio(src);
      audioRef.current = audio;

      audio.onplay = () => setIsPlaying(true);
      audio.onended = () => {
        setIsPlaying(false);
        setCurrentTime(0);
      };
      audio.onpause = () => setIsPlaying(false);
      audio.ontimeupdate = () => setCurrentTime(audio.currentTime);
      audio.onloadedmetadata = () => setDuration(audio.duration);

      audio.play().then(() => {
        setAutoPlayBlocked(false);
      }).catch(() => {
        // Browser blocked auto-play — surface a tap-to-hear prompt
        setAutoPlayBlocked(true);
        setTimeout(() => playButtonRef.current?.focus(), 120);
      });
    }
  }, [audioBase64, state]);

  useEffect(() => {
    if (state === "answered") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTypewriterActive(true);
      answerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [state]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim() || state === "loading") return;

    setState("loading");
    setAnswer("");
    setCard(null);
    setCitations([]);
    setAudioBase64(null);
    setHasVoice(false);
    setGated(false);
    setErrorMsg("");
    setCurrentTime(0);
    setDuration(0);
    setTypewriterActive(false);
    setAutoPlayBlocked(false);

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    try {
      const res = await fetch("/api/oracle/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: question.trim(), mode }),
      });

      const data = (await res.json()) as OracleResponse;

      if (!data.ok) {
        if (data.error === "initiate_required") {
          setGated(true);
          setState("error");
        } else {
          setErrorMsg(data.error ?? "The Oracle is silent.");
          setState("error");
        }
        return;
      }

      setAnswer(data.answer ?? "");
      setCard(data.card ?? null);
      setCitations(data.citations ?? []);
      setAudioBase64(data.audioBase64 ?? null);
      setHasVoice(data.hasVoice ?? false);
      setTrialUsed(data.trialUsed ?? false);
      if (data.trialRemaining !== undefined) setTrialRemaining(data.trialRemaining);
      setState("answered");
    } catch {
      setErrorMsg("A disturbance in the archive. Try again.");
      setState("error");
    }
  }

  function handlePlayPause() {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(() => {});
      setAutoPlayBlocked(false);
    }
  }

  function handleReset() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setState("idle");
    setAnswer("");
    setCard(null);
    setCitations([]);
    setAudioBase64(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setTrialUsed(false);
    setCaptureState("idle");
    setCaptureEmail("");
    setTypewriterActive(false);
    setAutoPlayBlocked(false);
  }

  return (
    // Drawn for a dark ground: every caller places it on one.
    <div className="on-dark space-y-7 text-white">
      {/* ── Question form ── */}
      <form ref={formRef} onSubmit={handleSubmit}>
        <div role="radiogroup" aria-label="Oracle mode" className="flex flex-wrap gap-x-7">
          {([
            { id: "ask", label: "Ask the archive" },
            { id: "divine", label: "Draw a card" },
          ] as const).map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={mode === m.id}
              onClick={() => setMode(m.id)}
              disabled={state === "loading"}
              className="min-h-11 text-[19px] font-bold decoration-press-yellow decoration-3 underline-offset-8 aria-checked:underline"
            >
              {m.label}
            </button>
          ))}
        </div>
        {mode === "divine" && (
          <p className="mt-3 max-w-[54ch] text-lg leading-normal">
            One card is drawn from the CultCodex deck and read against your question and everything ever said on the show.
          </p>
        )}
        <label htmlFor={id} className="mt-5 block text-[17px] font-bold">
          Your question
        </label>
        <textarea
          id={id}
          ref={textareaRef}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={mode === "divine" ? "What do you need to know?" : "Ask about a person, a pattern or an episode"}
          disabled={state === "loading"}
          rows={4}
          required
          maxLength={500}
          className="mt-3 w-full resize-y rounded-[10px] bg-white px-5 py-4 text-xl leading-snug text-press-ink placeholder:text-[#45466a] disabled:opacity-60"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e as unknown as React.FormEvent);
            }
          }}
        />
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button
            type="submit"
            disabled={state === "loading"}
            className="press-btn min-h-15 bg-press-yellow px-8 text-xl text-press-ink hover:bg-white disabled:cursor-not-allowed disabled:bg-press-pale"
          >
            {state === "loading"
              ? mode === "divine" ? "Drawing your card" : "Searching the archive"
              : mode === "divine" ? "Draw one card" : "Consult the Oracle"}
          </button>
          <span className="text-[17px]">{question.length} of 500 characters</span>
        </div>
      </form>

      {/* ── Loading ── */}
      {state === "loading" && (
        <p role="status" className="flex items-center gap-3 text-lg">
          <span aria-hidden="true" className="h-5 w-5 animate-spin rounded-full border-3 border-white/30 border-t-press-yellow" />
          {mode === "divine" ? "Shuffling the deck. This takes a few seconds." : "Reading the archive. This takes a few seconds."}
        </p>
      )}

      {/* ── Gated ── */}
      {state === "error" && gated && (
        <div role="alert" className="rounded-[20px] bg-press-yellow p-7 text-press-ink">
          <h2 className="text-4xl">You have used your free questions</h2>
          <p className="mt-3 text-lg leading-normal">
            Initiate+ gives you {INITIATE_ORACLE_MONTHLY_LIMIT} Oracle questions a month, Decode Mode and the Psychenomicon.
          </p>
          <Link href="/premium" className="press-btn mt-5 bg-press-ink text-white hover:bg-press-blue">
            Join for ${initiateTier.priceMonthly} a month
          </Link>
        </div>
      )}

      {/* ── Generic error ── */}
      {state === "error" && !gated && (
        <div role="alert" className="rounded-[10px] bg-white px-5 py-4 text-lg text-press-ink">
          <p className="font-semibold">{errorMsg || "The Oracle is unavailable."}</p>
          <button
            type="button"
            onClick={() => formRef.current?.requestSubmit()}
            className="mt-1 min-h-11 font-bold underline underline-offset-4"
          >
            Ask this question again
          </button>
        </div>
      )}

      {/* ── Answer ── */}
      {state === "answered" && (
        <div ref={answerRef} className="animate-fadeIn space-y-5">
          {/* ── Voice player — first thing they see ── */}
          {hasVoice && audioBase64 && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <button
                ref={playButtonRef}
                type="button"
                onClick={handlePlayPause}
                className="press-btn gap-3 bg-press-yellow text-press-ink hover:bg-white"
              >
                {isPlaying ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
                {isPlaying ? "Pause" : autoPlayBlocked ? "Hear the Oracle" : "Play"}
              </button>
              <div aria-hidden="true" className="flex h-9 min-w-0 flex-1 basis-40 items-end gap-0.5">
                {BAR_HEIGHTS.map((h, i) => (
                  <span
                    key={i}
                    className={`flex-1 rounded-[2px] bg-press-pale ${isPlaying ? "animate-waveform" : "opacity-50"}`}
                    style={{ height: `${Math.round(h * 36)}px`, animationDelay: `${(i % 8) * 0.1}s` }}
                  />
                ))}
              </div>
              <span className="text-[17px] tabular-nums">
                {formatTime(currentTime)} of {formatTime(duration)}
              </span>
            </div>
          )}

          {/* ── Oracle response ── */}
          <div className="rounded-[20px] bg-white p-6 text-press-ink sm:p-9">
            <p className="text-lg font-semibold">You asked: {question}</p>
            <div className="mt-5">
              {card ? (
                <DivinationReading slug={card.slug} reversed={card.reversed} text={displayedAnswer} done={displayedAnswer.length >= answer.length} />
              ) : (
                <>
                  {/* The archive came up empty: the Shadow Oracle's sign says it for her. */}
                  {answer.startsWith("The archive holds no record") && <ShadowOracle variant="silent" />}
                  <blockquote className="min-h-12 max-w-[62ch] whitespace-pre-line text-xl leading-relaxed">
                    {displayedAnswer}
                    {displayedAnswer.length < answer.length && (
                      <span aria-hidden="true" className="ml-0.5 inline-block h-[1.1em] w-0.5 animate-pulse bg-press-ink align-middle" />
                    )}
                  </blockquote>
                </>
              )}
            </div>

            {/* ── Citations ── */}
            {citations.length > 0 && (
              <div className="mt-7 border-t-3 border-press-ink pt-4">
                <h3 className="text-lg font-bold">Where this comes from</h3>
                <ul className="mt-1">
                  {citations.map((c, i) => (
                    <li key={i}>
                      <Link
                        href={c.href}
                        className="flex min-h-11 flex-wrap items-baseline gap-x-3 border-b border-[#a9acc4] py-2.5 text-[17px] hover:text-press-blue"
                      >
                        <span className="w-24 text-ink-2 first-letter:uppercase">{c.type}</span>
                        <span className="min-w-0 flex-1 break-words font-semibold underline underline-offset-4">{c.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* ── Email capture after free trial ── */}
          {trialUsed && captureState !== "done" && (
            <div className="rounded-[20px] bg-press-yellow p-6 text-press-ink sm:p-8">
              <h2 className="text-4xl">
                {trialRemaining !== null && trialRemaining > 0
                  ? `${trialRemaining} free question${trialRemaining === 1 ? "" : "s"} left this month`
                  : "That was your last free question this month"}
              </h2>
              <p className="mt-3 text-lg leading-normal">
                Initiate+ opens {INITIATE_ORACLE_MONTHLY_LIMIT} Oracle questions each month, plus Decode Mode and the full
                Psychenomicon. Leave your email and we&apos;ll send you the way in, or{" "}
                <Link href="/premium" className="font-bold underline underline-offset-4">
                  join now
                </Link>
                .
              </p>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!captureEmail.trim() || captureState === "saving") return;
                  setCaptureState("saving");
                  try {
                    await fetch("/api/subscribe", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ email: captureEmail.trim() }),
                    });
                  } finally {
                    setCaptureState("done");
                  }
                }}
                className="mt-4 flex flex-wrap items-end gap-3"
              >
                <label className="grid min-w-0 flex-1 basis-60 gap-1.5 text-base font-bold">
                  Email address
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={captureEmail}
                    onChange={(e) => setCaptureEmail(e.target.value)}
                    className="press-field h-14 w-full text-lg"
                  />
                </label>
                <button
                  type="submit"
                  disabled={captureState === "saving"}
                  className="press-btn bg-press-ink text-white hover:bg-press-blue disabled:opacity-60"
                >
                  {captureState === "saving" ? "Sending" : "Send me in"}
                </button>
              </form>
            </div>
          )}

          {trialUsed && captureState === "done" && (
            <p role="status" className="rounded-[10px] bg-press-yellow px-5 py-4 text-lg text-press-ink">
              Received. Check your inbox, or{" "}
              <Link href="/premium" className="font-bold underline underline-offset-4">
                join now
              </Link>
              .
            </p>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="min-h-11 text-lg font-bold underline underline-offset-4 hover:text-press-yellow"
          >
            Ask another question
          </button>
        </div>
      )}
    </div>
  );
}

function PlayIcon({ size = 10 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
      <path d="M2 1.5l6 3.5-6 3.5V1.5z" />
    </svg>
  );
}

function PauseIcon({ size = 10 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
      <rect x="2" y="1.5" width="2.5" height="7" rx="0.5" />
      <rect x="5.5" y="1.5" width="2.5" height="7" rx="0.5" />
    </svg>
  );
}
