import { QuoteShareButton } from "@/components/quotes/share-button";
import { PersonSigil } from "@/components/ui/person-sigil";
import {
  QuoteReactionBar,
  type QuoteReactionInitial,
} from "@/components/quotes/quote-reaction-bar";
import { formatSeconds } from "@/lib/format/duration";
import type { PersonType } from "@/generated/prisma/client";

interface QuoteHighlightCardProps {
  id: string;
  text: string;
  speakerName?: string | null;
  speakerAvatarUrl?: string | null;
  speakerSlug?: string | null;
  speakerType?: PersonType | null;
  timestampSeconds?: number | null;
  reactions?: QuoteReactionInitial;
  isAuthenticated?: boolean;
}

export function QuoteHighlightCard({
  id,
  text,
  speakerName,
  speakerAvatarUrl,
  speakerSlug,
  speakerType,
  timestampSeconds,
  reactions,
  isAuthenticated = false,
}: QuoteHighlightCardProps) {
  return (
    <div className="border-t-2 border-ink pt-4">
      <blockquote className="max-w-[60ch] text-xl font-medium leading-snug">&ldquo;{text}&rdquo;</blockquote>

      {/* Attribution + share */}
      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {speakerName && (
            <>
              {speakerAvatarUrl ? (
                <img
                  src={speakerAvatarUrl}
                  alt=""
                  className="h-6 w-6 rounded-full"
                />
              ) : speakerSlug ? (
                <PersonSigil
                  slug={speakerSlug}
                  name={speakerName}
                  personType={speakerType ?? "guest"}
                  size={24}
                  decorative
                  className="rounded-full"
                />
              ) : (
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-gold/20 text-[12px] font-bold text-accent-gold-text">
                  {speakerName[0]?.toUpperCase()}
                </div>
              )}
              <span className="text-[17px] font-semibold">
                {speakerName}
              </span>
            </>
          )}
          {timestampSeconds != null && (
            <span className="font-mono text-[12px] text-text-muted">
              at {formatSeconds(timestampSeconds)}
            </span>
          )}
        </div>
        <QuoteShareButton quoteId={id} quoteText={text} />
      </div>

      {reactions && (
        <div className="mt-3">
          <QuoteReactionBar
            quoteId={id}
            initial={reactions}
            isAuthenticated={isAuthenticated}
          />
        </div>
      )}
    </div>
  );
}
