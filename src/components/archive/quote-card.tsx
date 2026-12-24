import Link from "next/link";
import { formatSeconds } from "@/lib/format/duration";
import type { QuoteWithRelations } from "@/lib/queries/quotes";
import {
  QuoteReactionBar,
  type QuoteReactionInitial,
} from "@/components/quotes/quote-reaction-bar";

interface QuoteCardProps {
  quote: QuoteWithRelations;
  /** Optional pre-loaded reaction state. Omit to hide the reaction bar. */
  reactions?: QuoteReactionInitial;
  isAuthenticated?: boolean;
}

export function QuoteCard({
  quote,
  reactions,
  isAuthenticated = false,
}: QuoteCardProps) {
  return (
    <div className="border-t-2 border-ink pt-4 pb-5">
      <blockquote className="max-w-[60ch] text-xl font-medium leading-snug">&ldquo;{quote.text}&rdquo;</blockquote>

      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[17px] text-ink-2">
        {quote.speaker && (
          <Link href={`/people/${quote.speaker.slug}`} className="press-link font-semibold text-ink">
            {quote.speaker.displayName}
          </Link>
        )}
        {quote.episode && (
          <Link href={`/episodes/${quote.episode.slug}`} className="press-link">
            {quote.episode.title}
          </Link>
        )}
        {quote.timestampSeconds != null && <span>{formatSeconds(quote.timestampSeconds)}</span>}
      </p>

      {reactions && (
        <div className="mt-3 pt-3 border-t border-border/50">
          <QuoteReactionBar
            quoteId={quote.id}
            initial={reactions}
            isAuthenticated={isAuthenticated}
          />
        </div>
      )}
    </div>
  );
}
