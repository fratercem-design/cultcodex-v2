import Link from "next/link";

interface SuggestCorrectionProps {
  entityType: "person" | "lore" | "episode" | "topic";
  entityTitle: string;
  className?: string;
}

export function SuggestCorrection({ entityType, entityTitle, className }: SuggestCorrectionProps) {
  const correctionHref = `/corrections?type=${entityType}&title=${encodeURIComponent(entityTitle)}`;

  return (
    <aside className={`border-t-3 border-ink pt-4 text-[17px] text-ink-2 ${className ?? ""}`}>
      <p>
        This page is generated from stream content and AI analysis. Details may be approximate, or repeat
        what was said on the show rather than fact.{" "}
        <Link href={correctionHref} className="press-link">
          Suggest a correction
        </Link>
      </p>
    </aside>
  );
}
