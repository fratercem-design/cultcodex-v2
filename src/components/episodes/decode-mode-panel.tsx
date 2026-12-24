"use client";

import { useState } from "react";
import Link from "next/link";

interface PsychBreakdown {
  speaker: string;
  traits: string[];
  drivers: string[];
  signals: string[];
}

interface PowerDynamics {
  dominant: string;
  evidence: string[];
  shifts: string[];
}

interface ManipulationSignal {
  tactic: string;
  who: string;
  evidence: string;
}

interface Archetype {
  speaker: string;
  archetype: string;
  supporting: string;
}

interface DecodeData {
  psychological_breakdown?: PsychBreakdown[];
  power_dynamics?: PowerDynamics;
  manipulation_signals?: ManipulationSignal[];
  archetypes?: Archetype[];
  key_patterns?: string[];
  generated_at?: string;
}

interface DecodeModeLockedProps {
  isAuthenticated: boolean;
}

function DecodeModeLocked({ isAuthenticated }: DecodeModeLockedProps) {
  return (
    <div className="rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-4">
      <h3 className="font-display text-xl font-bold text-ink">
        Decode Mode — Initiates see this.
      </h3>
      <p className="text-sm text-text-muted max-w-sm leading-relaxed">
        AI psychological analysis of every panel. Power dynamics, manipulation signals, archetypes, and patterns — mapped and structured.
      </p>
      <div className="flex flex-wrap gap-3 pt-1">
        {!isAuthenticated && (
          <Link
            href="/api/auth/signin"
            className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-2"
          >
            Sign in first
          </Link>
        )}
        <Link
          href="/premium#access"
          className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-2"
        >
          Become Initiate+ — $10/mo
        </Link>
      </div>
    </div>
  );
}

function DecodeSection({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-t-3 border-ink">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-elevated transition-colors"
      >
        <span className="font-mono text-[12px] uppercase text-accent-violet-text">{title}</span>
        <span className="font-mono text-xs text-text-muted">{open ? "−" : "+"}</span>
      </button>
      {open && <div className="px-4 pb-4 pt-1 space-y-3">{children}</div>}
    </div>
  );
}

function Tag({ label, variant = "default" }: { label: string; variant?: "default" | "red" | "violet" }) {
  return (
    <span className="rounded-md bg-elevated px-2 py-0.5 text-[15px] font-semibold text-ink first-letter:uppercase inline-flex items-center">
      {label}
    </span>
  );
}

interface DecodeModeProps {
  decodeData: DecodeData | null;
  isUnlocked: boolean;
  isAuthenticated: boolean;
}

export function DecodeModePanel({ decodeData, isUnlocked, isAuthenticated }: DecodeModeProps) {
  if (!isUnlocked) {
    return <DecodeModeLocked isAuthenticated={isAuthenticated} />;
  }

  if (!decodeData) {
    return (
      <div className="border-t-2 border-ink pt-4 pb-5 space-y-2">
        <p className="text-xl font-bold text-ink">Decode pending</p>
          <p className="text-sm text-text-muted">Analysis not yet generated for this episode.</p>
      </div>
    );
  }

  const { psychological_breakdown, power_dynamics, manipulation_signals, archetypes, key_patterns, generated_at } = decodeData;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xl font-bold text-ink">Decode mode</p>
{generated_at && (
          <p className="font-mono text-[12px] text-text-muted">
            Generated {new Date(generated_at).toLocaleDateString("en-US", { timeZone: "UTC" })}
          </p>
        )}
      </div>

      {/* Psychological Breakdown */}
      {psychological_breakdown && psychological_breakdown.length > 0 && (
        <DecodeSection title="Psychological Breakdown">
          <div className="space-y-4">
            {psychological_breakdown.map((p, i) => (
              <div key={i} className="space-y-2">
                <p className="font-mono text-xs font-semibold text-text-primary">{p.speaker}</p>
                {p.traits.length > 0 && (
                  <div>
                    <p className="font-mono text-[12px] uppercase text-text-muted mb-1">Traits</p>
                    <div className="flex flex-wrap gap-1">
                      {p.traits.map((t) => <Tag key={t} label={t} variant="violet" />)}
                    </div>
                  </div>
                )}
                {p.drivers.length > 0 && (
                  <div>
                    <p className="font-mono text-[12px] uppercase text-text-muted mb-1">Drivers</p>
                    <ul className="space-y-1">
                      {p.drivers.map((d) => (
                        <li key={d} className="text-xs text-text-muted leading-relaxed pl-3 border-l border-accent-violet/30">
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {p.signals.length > 0 && (
                  <div>
                    <p className="font-mono text-[12px] uppercase text-text-muted mb-1">Observable Signals</p>
                    <ul className="space-y-1">
                      {p.signals.map((s) => (
                        <li key={s} className="text-xs text-text-muted leading-relaxed pl-3 border-l border-border">
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </DecodeSection>
      )}

      {/* Power Dynamics */}
      {power_dynamics && (
        <DecodeSection title="Power Dynamics">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[12px] uppercase text-text-muted">Dominant</span>
              <Tag label={power_dynamics.dominant} variant="violet" />
            </div>
            {power_dynamics.evidence.length > 0 && (
              <div>
                <p className="font-mono text-[12px] uppercase text-text-muted mb-1">Evidence</p>
                <ul className="space-y-1.5">
                  {power_dynamics.evidence.map((e) => (
                    <li key={e} className="text-xs text-text-muted leading-relaxed pl-3 border-l border-accent-violet/30">
                      {e}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {power_dynamics.shifts.length > 0 && (
              <div>
                <p className="font-mono text-[12px] uppercase text-text-muted mb-1">Power Shifts</p>
                <ul className="space-y-1.5">
                  {power_dynamics.shifts.map((s) => (
                    <li key={s} className="text-xs text-text-muted leading-relaxed pl-3 border-l border-amber-500/30">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </DecodeSection>
      )}

      {/* Manipulation Signals */}
      {manipulation_signals && manipulation_signals.length > 0 && (
        <DecodeSection title="Manipulation Signals">
          <div className="space-y-3">
            {manipulation_signals.map((m, i) => (
              <div key={i} className="rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Tag label={m.tactic} variant="red" />
                  <span className="font-mono text-[12px] text-text-muted">by {m.who}</span>
                </div>
                <p className="text-xs text-text-muted leading-relaxed italic">&quot;{m.evidence}&quot;</p>
              </div>
            ))}
          </div>
        </DecodeSection>
      )}

      {/* Archetypes */}
      {archetypes && archetypes.length > 0 && (
        <DecodeSection title="Archetypes">
          <div className="grid gap-3 sm:grid-cols-2">
            {archetypes.map((a, i) => (
              <div key={i} className="border-t-2 border-ink pt-4 pb-5 space-y-1">
                <p className="font-mono text-xs font-semibold text-text-primary">{a.speaker}</p>
                <Tag label={a.archetype} variant="violet" />
                <p className="text-xs text-text-muted leading-relaxed">{a.supporting}</p>
              </div>
            ))}
          </div>
        </DecodeSection>
      )}

      {/* Key Patterns */}
      {key_patterns && key_patterns.length > 0 && (
        <DecodeSection title="Key Patterns">
          <ul className="space-y-2">
            {key_patterns.map((p) => (
              <li key={p} className="flex items-start gap-2 text-xs text-text-muted leading-relaxed">
                <span className="text-accent-violet-text mt-0.5 flex-shrink-0">✦</span>
                {p}
              </li>
            ))}
          </ul>
        </DecodeSection>
      )}
    </div>
  );
}
