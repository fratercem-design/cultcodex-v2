/**
 * SplitSummaryCard
 *
 * Renders the fact/interpretation split for episodes enriched with the
 * new two-field format (summaryFacts + summaryThemes).
 *
 * "What happened" is grounded in the transcript; "One reading of it" is
 * flagged as AI interpretation.
 *
 * Falls back gracefully when summaryThemes is absent (shows facts only).
 */

import { renderWithTimestamps } from "@/lib/format/render-timestamps";
import { AiNotice } from "@/components/ui/ai-notice";
import { HumanReviewBadge } from "@/components/ui/human-review-badge";
import type { ConfidenceTier } from "@/lib/format/confidence-tier";

interface SplitSummaryProps {
  summaryFacts: string;
  summaryThemes?: string | null;
  youtubeVideoId?: string | null;
  confidenceTier: ConfidenceTier;
  isHumanReviewed?: boolean;
  humanReviewedAt?: Date | null;
}

export function SplitSummaryCard({
  summaryFacts,
  summaryThemes,
  youtubeVideoId,
  confidenceTier,
  isHumanReviewed,
  humanReviewedAt,
}: SplitSummaryProps) {
  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-[44px]">What happened</h2>
        {isHumanReviewed && <HumanReviewBadge reviewedAt={humanReviewedAt} variant="short" />}
      </div>
      <p className="mt-4 max-w-[66ch] text-[19px] leading-relaxed">{renderWithTimestamps(summaryFacts, youtubeVideoId)}</p>

      {summaryThemes && (
        <>
          <h3 className="mt-7 text-xl font-bold">One reading of it</h3>
          <p className="mt-2 max-w-[66ch] text-lg leading-relaxed text-ink-2">{summaryThemes}</p>
        </>
      )}

      <div className="mt-4">
        <AiNotice tier={confidenceTier} />
      </div>
    </section>
  );
}
