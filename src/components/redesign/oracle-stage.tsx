"use client";

import { useState, type ReactNode } from "react";
import { OracleConsole } from "@/components/oracle/oracle-console";

const IDEAS = [
  "What patterns show up when a panel turns hostile?",
  "How do recurring guests change across appearances?",
  "What does the archive say about manipulation tactics?",
  "Which episodes mark a real turning point for a guest?",
  "What archetypes keep recurring across the archive?",
];

/**
 * The Oracle page body from the redesign canvas: the navy hero with Nyx and
 * the console, then "Start with one of these", whose prompts fill the console.
 * The console itself (asking, drawing a card, the free-question limit,
 * citations, voice) is the existing component, unchanged.
 */
export function OracleStage({
  art,
  intro,
  afterConsole,
  aside,
}: {
  art: ReactNode;
  intro: ReactNode;
  afterConsole?: ReactNode;
  aside: ReactNode;
}) {
  const [prefill, setPrefill] = useState<{ q: string; n: number }>({ q: "", n: 0 });

  function pick(q: string) {
    setPrefill((p) => ({ q, n: p.n + 1 }));
    document.getElementById("oracle-console")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <section className="cx-band-ink">
        <div className="cx-wrap" style={{ paddingTop: 64, paddingBottom: 88, display: "flex", flexWrap: "wrap", gap: "48px 72px", alignItems: "flex-start" }}>
          <div style={{ flex: "0 1 420px", margin: "0 auto", width: "100%" }}>{art}</div>
          <div style={{ flex: "1 1 520px", minWidth: 0, display: "flex", flexDirection: "column", gap: 26 }}>
            <h1 className="cx-display cx-h1">Ask the Oracle</h1>
            {intro}
            <div id="oracle-console" className="cx-oracle-console" style={{ scrollMarginTop: 24 }}>
              <OracleConsole prefillQuestion={prefill.q || undefined} prefillNonce={prefill.n} />
            </div>
            {afterConsole}
          </div>
        </div>
      </section>
      <section className="cx-wrap" style={{ paddingTop: 80, paddingBottom: 96, display: "flex", flexWrap: "wrap", gap: "56px 72px" }}>
        <div style={{ flex: "2 1 520px", minWidth: 0, display: "flex", flexDirection: "column", gap: 18 }}>
          <h2 className="cx-display cx-h2-52">Start with one of these</h2>
          <div className="cx-rows">
            {IDEAS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => pick(q)}
                style={{ padding: "18px 0", border: 0, borderBottom: "1px solid #a9acc4", background: "none", color: "#14143a", textAlign: "left", font: "600 22px/1.3 var(--cx-font-body)", cursor: "pointer" }}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
        <div style={{ flex: "1 1 320px", display: "flex", flexDirection: "column", gap: 24 }}>{aside}</div>
      </section>
    </>
  );
}
