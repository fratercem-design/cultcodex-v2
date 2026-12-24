import { StartHereQuiz } from "@/components/start-here/start-here-quiz";
import Link from "next/link";
import type { Metadata } from "next";
import { getCounts, fmtEpisodeCount } from "@/lib/queries/stats";

export async function generateMetadata(): Promise<Metadata> {
  const counts = await getCounts().catch(() => null);
  return {
    alternates: { canonical: "/start-here/quiz" },
    title: "Find Your Path — CultCodex",
    description: `Three questions. A personalized entry point into ${fmtEpisodeCount(counts?.episodes ?? 0)} transmissions.`,
  };
}

export default async function StartHereQuizPage() {
  const counts = await getCounts().catch(() => null);

  return (
    <div className="mx-auto max-w-7xl px-5 py-16 space-y-12 *:max-w-3xl">
      <div className="space-y-3">
        <p className="font-mono text-[12px] uppercase text-accent-gold-text">
          ✦ &nbsp; CultCodex &nbsp; ✦
        </p>
        <h1 className="font-display font-bold text-[clamp(44px,6.4vw,92px)] text-ink">
          Find Your Path
        </h1>
        <p className="font-mono text-xs text-text-muted max-w-md leading-relaxed">
          Three questions. The archive calibrates around your answers and gives
          you a personal entry point into {fmtEpisodeCount(counts?.episodes ?? 0)} transmissions.
        </p>
      </div>


      <StartHereQuiz />

      <div className="pt-4">
        <Link
          href="/start-here"
          className="font-mono text-[12px] text-text-muted hover:text-text-primary transition-colors underline underline-offset-4"
        >
          ← back to start here
        </Link>
      </div>
    </div>
  );
}
