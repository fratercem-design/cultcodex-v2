import Link from "next/link";

interface ArchiveNoticeProps {
  entityType: "person" | "episode" | "lore";
  className?: string;
}

const NOTICE_TEXT: Record<string, { heading: string; body: string }> = {
  person: {
    heading: "Auto-Generated Profile",
    body: "This profile was automatically created from public stream appearances. Information is AI-extracted and may contain inaccuracies. This page does not represent the views or endorsement of the individual.",
  },
  episode: {
    heading: "AI-Assisted Summary",
    body: "This episode summary was generated using AI analysis of the transcript or metadata. Details may be approximate.",
  },
  lore: {
    heading: "Community-Cataloged Lore",
    body: "This lore entry was extracted from stream discussions using AI. Canon status reflects in-stream characterization, not objective truth.",
  },
};

export function ArchiveNotice({ entityType, className }: ArchiveNoticeProps) {
  const notice = NOTICE_TEXT[entityType] ?? NOTICE_TEXT.episode;

  return (
    <aside className={`text-[17px] text-ink-2 ${className ?? ""}`} role="note" aria-label="Archive notice">
      <p className="max-w-[80ch]">
        <strong className="text-ink">{notice.heading}.</strong> {notice.body}{" "}
        <Link href="/corrections" className="press-link">
          Report an error
        </Link>{" "}
        or read the{" "}
        <Link href="/content-policy" className="press-link">
          content policy
        </Link>
        .
      </p>
    </aside>
  );
}
