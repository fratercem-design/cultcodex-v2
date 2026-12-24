import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = buildMetadata({
  title: "Welcome, Initiate",
  description: "You're in. The archive is now a tool you can use.",
  path: "/welcome/initiate",
});

const BENEFITS = [
  {
    icon: "📜",
    title: "Full Transcripts",
    body: "Every word spoken — searchable, timestamped, and linked directly to the video. Click any line to jump to that exact moment.",
  },
  {
    icon: "🧠",
    title: "Decode Mode",
    body: "AI psychological breakdowns of every panel. Behavior patterns, conflict dynamics, manipulation tactics — named and mapped.",
  },
  {
    icon: "🔍",
    title: "Advanced Search",
    body: "Search by archetype, behavioral pattern, or conflict type across the entire archive. Find every time a tactic was used.",
  },
  {
    icon: "⚡",
    title: "Key Moments Timeline",
    body: "Every episode has a Key Moments strip marking where it turns, so you can jump straight there instead of rewatching.",
  },
  {
    icon: "📚",
    title: "Personal Codex",
    body: "Save episodes, quotes, and signals. Build your own reference layer inside the archive. Your intelligence file, not ours.",
  },
  {
    icon: "🎭",
    title: "Members-Only Playlists",
    body: "Sequences you can't build from the public archive: thematic runs, guest arcs, and pattern threads.",
  },
];

const STARTING_POINTS = [
  { label: "Browse the full episode archive", href: "/episodes" },
  { label: "Explore topics and signals", href: "/topics" },
  { label: "Search the transcripts", href: "/search" },
  { label: "Read the lore", href: "/lore" },
  { label: "View member profiles", href: "/members" },
];

export default function WelcomeInitiatePage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-16 space-y-16">

      {/* ── Hero ── */}
      <section className="space-y-5">
        <p className="font-mono text-[12px] uppercase text-accent-gold-text">
          ✦ &nbsp; transmission confirmed &nbsp; ✦
        </p>
        <h1
          className="font-serif font-black text-[clamp(44px,6.4vw,92px)]"
        >
          Welcome, Initiate.
        </h1>
        <p className="font-mono text-sm text-text-muted max-w-xl leading-relaxed">
          You&rsquo;re no longer watching from the outside. The archive is now a tool,
          and you know how to use it.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/episodes"
            className="press-btn bg-press-ink text-white hover:bg-press-blue"
          >
            Enter the Archive
          </Link>
          <Link
            href="/search"
            className="press-btn border-2 border-ink text-ink hover:bg-press-pale"
          >
            Search Transcripts
          </Link>
        </div>
      </section>


      {/* ── What just opened ── */}
      <section className="space-y-6">
        <p className="text-xl font-bold text-ink">What just opened</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b) => (
            <div
              key={b.title}
              className="rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-2.5"
            >
              <span className="text-2xl">{b.icon}</span>
              <h3 className="font-display text-xl font-bold">{b.title}</h3>
              <p className="font-mono text-[12px] text-text-muted leading-relaxed">{b.body}</p>
            </div>
          ))}
        </div>
      </section>


      {/* ── Where to go first ── */}
      <section className="max-w-2xl space-y-5">
        <p className="text-xl font-bold text-ink">Where to go first</p>
          <div className="space-y-2">
          {STARTING_POINTS.map((s, i) => (
            <Link
              key={s.href}
              href={s.href}
              className="border-t-2 border-ink pt-4 pb-5 flex items-center gap-4 group"
            >
              <span className="font-mono text-lg font-bold text-accent-gold-text w-6 flex-shrink-0">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-mono text-sm text-text-muted group-hover:text-accent-gold-text transition-colors">
                {s.label}
              </span>
              <span className="ml-auto font-mono text-[12px] text-accent-gold-text opacity-0 group-hover:opacity-100 transition-opacity">→</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Upgrade tease ── */}
      <section className="rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-4 max-w-2xl">
        <h3 className="font-display text-xl font-bold">Oracle Tier</h3>
        <p className="font-mono text-xs text-text-muted max-w-sm leading-relaxed">
          A personal codex page. Votes on future guests. Red Room Sessions. A named role in the archive.
          $25/month — when you&rsquo;re ready to stop watching and start shaping it.
        </p>
        <Link
          href="/premium#system"
          className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-2"
        >
          See what Oracle opens
        </Link>
      </section>

    </div>
  );
}
