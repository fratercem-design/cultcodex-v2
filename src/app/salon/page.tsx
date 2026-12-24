import Link from "next/link";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { hasSystemTier } from "@/lib/subscription";
import { getSalonThreads } from "@/lib/queries/salon";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { buildMetadata } from "@/lib/seo";
import { relativeTime } from "@/lib/format/relative-time";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "The Salon",
  description:
    "The Oracle-tier members salon — the room behind the room. Slow conversation with the people who've gone deepest into the archive.",
  path: "/salon",
});

export default async function SalonPage() {
  const user = await getCurrentUser();
  const unlocked = user ? await hasSystemTier(user.id) : false;

  if (!unlocked) {
    return (
      <>
        <PageHero cards={SECTION_CARDS.salon} tone="myth" title="The salon" subtitle="The room behind the room." />
        <div className="mx-auto max-w-7xl px-5 py-16 *:max-w-2xl">
          <div className="rounded-[20px] bg-press-pale p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-[34px] font-bold text-ink">
              The Salon is for Oracle members.
            </h2>
            <p className="max-w-md font-mono text-xs text-text-muted leading-relaxed">
              A slow, members-only room for the people who&apos;ve gone deepest into the
              archive. Weekly prompts, no algorithm, no noise. Become Oracle to take a seat.
            </p>
            <div className="pt-2">
              <Link
                href="/premium#system"
                className="press-btn border-2 border-ink text-ink hover:bg-press-pale gap-2"
              >
                {user ? "Become Oracle — $25/mo →" : "Sign in & become Oracle →"}
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  const threads = await getSalonThreads();

  return (
    <>
      <PageHero cards={SECTION_CARDS.salon} tone="myth"
        title="The salon"
        subtitle="The room behind the room. Speak freely."
      />
      <div className="mx-auto max-w-7xl px-5 py-12 space-y-4 *:max-w-3xl">
        {threads.length === 0 && (
          <p className="font-mono text-sm text-text-muted py-12">
            No threads yet. The first prompt is on its way.
          </p>
        )}
        {threads.map((t) => (
          <Link
            key={t.id}
            href={`/salon/${t.id}`}
            className="border-t-2 border-ink pt-4 pb-5 block"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {t.pinned && (
                    <span className="font-mono text-[12px] uppercase text-accent-violet-text">
                      ✦ pinned
                    </span>
                  )}
                  {t.closed && (
                    <span className="font-mono text-[12px] uppercase text-text-muted">
                      closed
                    </span>
                  )}
                </div>
                <h2 className="font-display text-[34px] font-bold text-ink">{t.title}</h2>
                <p className="font-mono text-xs text-text-muted leading-relaxed line-clamp-2">
                  {t.prompt}
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-3 font-mono text-[12px] text-text-muted">
              <span>{t._count.posts} {t._count.posts === 1 ? "voice" : "voices"}</span>
              <span>·</span>
              <span>opened {relativeTime(t.createdAt)}</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
