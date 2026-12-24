import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { LivePlayer } from "./live-player";
import { LiveChat } from "@/components/live/live-chat";
import { SubscribeForm } from "@/components/live/subscribe-form";

export const metadata: Metadata = {
  alternates: { canonical: "/live" },
  title: "Live — CultCodex",
  description: "Watch Cult of Psyche live streams",
};

export const dynamic = "force-dynamic";

export default async function LivePage() {
  const status = await prisma.liveStatus.findUnique({
    where: { id: "singleton" },
  });

  const user = await getCurrentUser();

  const isLive = status?.isLive ?? false;
  const videoId = status?.videoId ?? null;
  const title = status?.title ?? "Cult of Psyche Live Stream";

  const recentMessages = isLive
    ? await prisma.chatMessage.findMany({
        where: { flagged: false },
        orderBy: { createdAt: "asc" },
        take: 100,
        select: {
          id: true,
          userId: true,
          displayName: true,
          avatarUrl: true,
          content: true,
          createdAt: true,
        },
      })
    : [];

  return (
    <>
      <PageHero cards={SECTION_CARDS.broadcast} tone="archive"
        title={isLive ? "Live now" : "Live stream"}
        subtitle={isLive ? title : "The next stream is not scheduled yet."}
      />

      <div className="mx-auto max-w-7xl px-5 py-6">
        {isLive && videoId ? (
          <div className="space-y-6">
            <LivePlayer videoId={videoId} />
            <LiveChat
              isLive={isLive}
              isAuthenticated={!!user}
              initialMessages={JSON.parse(JSON.stringify(recentMessages))}
            />
          </div>
        ) : videoId ? (
          /* Offline but has a last-played video — show replay */
          <div className="space-y-6">
            <div className="border-t-2 border-ink pt-4 pb-5">
              <p className="mb-3 font-mono text-xs text-text-muted">
                LAST STREAM REPLAY
              </p>
              <div className="aspect-video w-full overflow-hidden rounded">
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}`}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
            <SubscribeForm />
          </div>
        ) : (
          /* No video at all */
          <div className="space-y-6">
            <div className="border-t-2 border-ink pt-4 pb-5">
              <p className="text-2xl font-bold">
                No stream scheduled yet
              </p>
              <p className="mt-2 font-mono text-xs text-text-muted">
                Subscribe below to get notified when we go live
              </p>
            </div>
            <SubscribeForm />
          </div>
        )}
      </div>
    </>
  );
}
