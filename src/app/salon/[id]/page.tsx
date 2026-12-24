import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { hasSystemTier } from "@/lib/subscription";
import { getSalonThread } from "@/lib/queries/salon";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { buildMetadata } from "@/lib/seo";
import { SalonThreadView } from "@/components/salon/salon-thread-view";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const thread = await getSalonThread(id);
  return buildMetadata({
    title: thread ? `${thread.title} — The Salon` : "The Salon",
    description: thread?.prompt ?? "The Oracle-tier members salon.",
    path: `/salon/${id}`,
  });
}

export default async function SalonThreadPage({ params }: PageProps) {
  const { id } = await params;
  const user = await getCurrentUser();
  const unlocked = user ? await hasSystemTier(user.id) : false;

  if (!unlocked) {
    return (
      <>
        <PageHero cards={SECTION_CARDS.salon} tone="myth" title="The salon" subtitle="Oracle members only." />
        <div className="mx-auto max-w-7xl px-5 py-16 *:max-w-2xl">
          <Link
            href="/premium#system"
            className="press-btn border-2 border-ink text-ink hover:bg-press-pale gap-2"
          >
            Become Oracle to enter
          </Link>
        </div>
      </>
    );
  }

  const thread = await getSalonThread(id);
  if (!thread) notFound();

  return (
    <>
      <PageHero cards={SECTION_CARDS.salon} tone="myth" title="The salon" subtitle={thread.title} />
      <div className="mx-auto max-w-7xl px-5 py-12 *:max-w-3xl">
        <Link href="/salon" className="font-mono text-xs text-text-muted hover:text-accent-violet-text underline underline-offset-4">
          ← All threads
        </Link>

        <div className="rounded-[20px] bg-press-pale p-6 sm:p-8 mt-4">
          <h1 className="font-display font-bold text-[clamp(44px,6.4vw,92px)] text-ink">{thread.title}</h1>
          <p className="mt-3 font-mono text-sm text-text-muted leading-relaxed whitespace-pre-line">
            {thread.prompt}
          </p>
        </div>

        <SalonThreadView
          threadId={thread.id}
          closed={thread.closed}
          initialPosts={thread.posts.map((p) => ({
            id: p.id,
            content: p.content,
            createdAt: p.createdAt.toISOString(),
            user: {
              id: p.user.id,
              displayName: p.user.displayName,
              avatarUrl: p.user.avatarUrl,
              memberTitle: p.user.memberTitle,
            },
          }))}
          currentUserId={user!.id}
        />
      </div>
    </>
  );
}
