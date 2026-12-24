import { cn } from "@/lib/utils";

interface SectionCardProps {
  title?: string;
  className?: string;
  /**
   * Heading level for `title`. Defaults to 3 to preserve the level every
   * existing caller already renders. Pass 2 where the card is a top-level
   * section directly under the page `<h1>` — otherwise the outline skips
   * h1 → h3, which screen-reader heading navigation reports as a gap.
   * Styling is driven by className, so this changes semantics only.
   */
  headingLevel?: 2 | 3 | 4;
  children: React.ReactNode;
}

export function SectionCard({ title, className, headingLevel = 3, children }: SectionCardProps) {
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4";
  return (
    <div className={cn("border-t-3 border-ink pt-4", className)}>
      {title && <Heading className="mb-4 font-gothic text-[34px] font-bold leading-none!">{title}</Heading>}
      {children}
    </div>
  );
}
