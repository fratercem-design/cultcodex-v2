// Order matters: the sample open by default is the topic-level one. The two
// samples that characterise named individuals follow it and should be
// replaced with topic-level questions (real Oracle outputs) — publicly
// profiling private guests as marketing is flagged in the 2026-09 audit
// (OR-03).
const EXCHANGES = [
  {
    q: "What recurring dynamic appears most often when panels go off-script?",
    a: "When the structure of a panel breaks down — a guest goes silent, a fight starts, or someone leaves — the same thing happens: Psyche doesn't rescue the situation, she observes it. This observation-over-intervention posture recurs in documented breakdown moments. The effect is that the chaos becomes content, which may be the actual design. Secondary pattern: the person who tries to restore order (smooth things over, redirect, defuse) almost always loses status in the exchange. Intervention is punished; witnessing is rewarded. The archive documents this across multi-hour sessions.",
    citations: ["Panel dynamics", "Behavioral archive", "600+ sessions"],
  },
  {
    q: "What's Beetle's core behavioral pattern across appearances?",
    a: "Across documented appearances, Beetle follows a consistent three-phase arc: initial warmth and agreement, a pivot to destabilization when direct challenge arises, then withdrawal framed as philosophical distance. The destabilization move is almost always the same — a rapid reframe of the host's premise as a personal failing rather than a factual disagreement. In over half of appearances, this is preceded by three rapid topic changes before the pivot lands. The pattern holds across wildly different panel compositions, which suggests it's structural, not reactive.",
    citations: ["People / Beetle", "47+ episodes", "Behavioral signature"],
  },
  {
    q: "Has anyone ever successfully pushed back against Psyche and held their ground?",
    a: "Three figures maintain sustained counter-framing across multiple appearances without conceding or being absorbed. The most consistent is someone who reframes Psyche's framing before responding — never engaging the premise directly, always replacing it. A second figure uses extended silence as leverage; Psyche fills the silence almost every time, revealing the structure of what she actually wanted to say. The third wins by agreeing completely and then making the agreed-upon point collapse under its own logic. All three share a single trait: they never defend.",
    citations: ["Episode archive", "Behavioral analysis", "Pattern extraction"],
  },
];

export function OracleExampleExchanges() {
  return (
    <section aria-labelledby="samples-heading">
      <h2 id="samples-heading" className="text-[52px]">
        What an answer looks like
      </h2>
      <div className="mt-5 border-t-3 border-ink">
        {EXCHANGES.map((ex, i) => (
          <details key={ex.q} open={i === 0} className="border-b border-line-strong">
            <summary className="cursor-pointer py-4 text-[22px] font-semibold leading-tight hover:text-evidence">{ex.q}</summary>
            <div className="pb-6">
              <p className="max-w-[68ch] text-lg leading-relaxed">{ex.a}</p>
              <p className="mt-3 text-[17px] text-ink-2">Cites {ex.citations.join(", ")}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
