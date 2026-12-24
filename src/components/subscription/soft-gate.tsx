/**
 * SoftGate — Reusable subscription-gate wrapper.
 *
 * Shows the first N children (or a "preview" slot) to everyone, then
 * blurs/fades the rest behind a CTA that routes to /premium?tier=<slug>.
 * Unlike a hard 403, the user always sees *something* — enough to know
 * what they'd be unlocking.
 *
 * Usage:
 *   <SoftGate isUnlocked={hasTier} tier="access" feature="Full transcripts">
 *     <TranscriptBody segments={segments} />
 *   </SoftGate>
 *
 * The caller decides `isUnlocked` server-side (e.g. via tierUnlocks()).
 * When unlocked, children render as-is with no wrapper overhead.
 */
import Link from "next/link";
import type { TierSlug } from "@/lib/subscription-tiers";
import { getTier } from "@/lib/subscription-tiers";

interface SoftGateProps {
  /** Is the current viewer permitted to see the full content? */
  isUnlocked: boolean;
  /** Which tier unlocks this surface. Used in the CTA copy. */
  tier: TierSlug;
  /** Human label of what's being gated, e.g. "Full transcripts". */
  feature: string;
  /** What shows behind the gate (blurred/faded preview). */
  children: React.ReactNode;
  /** Optional teaser that always renders above the gate, even when locked. */
  preview?: React.ReactNode;
  /** How much of the children to show before fading out (CSS mask). */
  previewHeight?: number;
}

export function SoftGate({
  isUnlocked,
  tier,
  feature,
  children,
  preview,
  previewHeight = 220,
}: SoftGateProps) {
  // Unlocked: just render the content. Zero overhead.
  if (isUnlocked) return <>{children}</>;

  const t = getTier(tier);
  const accentTextCls =
    t.accent === "violet" ? "text-accent-violet-text" : "text-accent-gold-text";
  const accentBorderCls =
    t.accent === "violet" ? "border-accent-violet/40" : "border-accent-gold/40";

  return (
    <div className="relative">
      {preview && <div className="mb-4">{preview}</div>}

      {/* Blurred preview of the gated children */}
      <div
        className="relative overflow-hidden rounded-t-lg"
        style={{
          maxHeight: `${previewHeight}px`,
          maskImage: "linear-gradient(to bottom, black 0%, black 40%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 40%, transparent 100%)",
        }}
        aria-hidden="true"
      >
        <div className="pointer-events-none select-none blur-sm opacity-50 saturate-50">
          {children}
        </div>
        {/* Lock icon overlay */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={`flex h-10 w-10 items-center justify-center rounded-full border ${accentBorderCls} bg-surface/80`}>
            <span className={`text-lg ${accentTextCls}`} aria-hidden>🔒</span>
          </div>
        </div>
      </div>

      {/* Unlock panel */}
      <div className={`rounded-[20px] bg-press-pale p-6 sm:p-8 relative -mt-2 ${accentBorderCls} space-y-3`}>
        <p className={`font-mono text-[12px] uppercase ${accentTextCls}`}>
          {"/// "}{t.role}{"_only"}
        </p>
        <h3 className="font-display text-xl font-bold text-ink">
          {t.role}s see this. Observers don&rsquo;t.
        </h3>
        <p className="text-sm text-text-muted max-w-md leading-relaxed">
          <span className="text-text-primary font-medium">{feature}</span> is included with {t.name} (${t.priceMonthly}/mo).
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href={`/premium#${t.slug}`}
            className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-2"
          >
            Become {t.role} — ${t.priceMonthly}/mo
          </Link>
          <Link
            href="/premium"
            className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-2"
          >
            See all tiers
          </Link>
        </div>
      </div>
    </div>
  );
}
