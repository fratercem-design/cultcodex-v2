import Link from "next/link";
import type { Metadata } from "next";
import { subscriberTokenValid } from "@/lib/subscriber-links";
import { confirmWorkbookReader } from "@/lib/workbook";

// Reached from the workbook email. Opening it proves the reader owns the
// address, so it confirms them on the list before offering the file.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your workbook — CultCodex",
  robots: { index: false, follow: false },
};

const NEXT_STEPS: { href: string; label: string; note: string }[] = [
  { href: "/archetype-quiz", label: "Take the archetype quiz", note: "Day 1 starts here" },
  { href: "/oracle", label: "Ask the Oracle", note: "3 free questions a month" },
  { href: "/premium", label: "See Initiate+", note: "the full archive" },
];

export default async function WorkbookDownloadPage({
  searchParams,
}: {
  searchParams: Promise<{ e?: string; t?: string }>;
}) {
  const { e, t } = await searchParams;
  const valid = subscriberTokenValid("workbook", e ?? null, t ?? null);

  if (!valid) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-center justify-center px-5 *:max-w-2xl">
        <h1 className="font-display font-bold text-[clamp(44px,6.4vw,92px)]">That link didn&rsquo;t work</h1>
        <p className="mt-3 text-sm leading-relaxed text-text-muted">
          It may have been cut short by your email app. Ask for a fresh one and it&rsquo;ll arrive in a minute.
        </p>
        <Link href="/initiation" className="mt-6 font-mono text-xs text-accent-gold-text underline underline-offset-4">
          Send me a new link
        </Link>
      </div>
    );
  }

  await confirmWorkbookReader(e!);
  const fileHref = `/api/workbook/download?${new URLSearchParams({ e: e!, t: t! })}`;

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-center justify-center px-5 *:max-w-2xl">
      <p className="font-mono text-[12px] uppercase text-accent-gold-text">{"// "}the first gate</p>
      <h1 className="mt-3 font-display font-bold text-[clamp(44px,6.4vw,92px)]">Your workbook is ready, darling.</h1>
      <p className="mt-3 text-sm leading-relaxed text-text-muted">
        44 pages, US Letter. Print it or fill it in on a tablet. This link keeps working, so you can come back for
        another copy.
      </p>
      <a
        href={fileHref}
        className="press-btn bg-press-ink text-white hover:bg-press-blue mt-6"
      >
        Download the PDF
      </a>
      <ul className="mt-10 w-full space-y-2 text-left">
        {NEXT_STEPS.map((s) => (
          <li key={s.href}>
            <Link
              href={s.href}
              className="border-t-2 border-ink pt-4 pb-5 flex justify-between font-mono text-xs text-text-primary"
            >
              <span>{s.label}</span>
              <span className="text-text-muted">{s.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
