import Link from "next/link";

interface BarListProps {
  rows: { label: string; count: number; href?: string }[];
  empty: string;
}

/** Ranked counts as labelled bars, scaled to the largest row. */
export function BarList({ rows, empty }: BarListProps) {
  if (rows.length === 0) return <p className="text-lg text-ink-2">{empty}</p>;
  const most = Math.max(1, ...rows.map((r) => r.count));

  return (
    <ol>
      {rows.map((r) => (
        <li key={r.href ?? r.label} className="flex min-h-12 items-center gap-4 border-b border-line-strong py-2">
          {r.href ? (
            <Link href={r.href} className="w-2/5 shrink-0 break-words text-lg font-semibold leading-tight hover:text-evidence">
              {r.label}
            </Link>
          ) : (
            <span className="w-2/5 shrink-0 break-words text-lg font-semibold leading-tight">{r.label}</span>
          )}
          <span aria-hidden="true" className="min-w-0 flex-1">
            <span className="block h-4 min-w-1 rounded-[3px] bg-press-blue" style={{ width: `${(r.count / most) * 100}%` }} />
          </span>
          <span className="w-16 shrink-0 text-right text-lg font-semibold tabular-nums">{r.count.toLocaleString("en-US")}</span>
        </li>
      ))}
    </ol>
  );
}
