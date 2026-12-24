import { trustedSummary } from "@/lib/format/speculative-summary";
export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import Image from "next/image";
import { fixThumbnailUrl } from "@/lib/format/thumbnail";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDate } from "@/lib/format/date";
import Link from "next/link";

export const metadata = {
  title: "My Favorites — CultCodex",
  alternates: { canonical: "/favorites" },
};

export default async function FavoritesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/signin");

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      episode: {
        select: {
          id: true,
          title: true,
          slug: true,
          episodeNumber: true,
          airDate: true,
          summaryShort: true,
          thumbnailUrl: true,
          status: true,
        },
      },
    },
  });

  const publishedFavorites = favorites;

  return (
    <div>
      <PageHero
        cards={SECTION_CARDS.sanctum}
        title="My favorites"
        subtitle={`${publishedFavorites.length} saved episode${publishedFavorites.length !== 1 ? "s" : ""}`}
      />
      <div className="mx-auto max-w-7xl px-5 py-8">
        {publishedFavorites.length === 0 ? (
          <>
            <EmptyState
              message="No favorites yet"
              suggestion="Browse episodes and tap ♥ to start collecting your favorites"
            />
            <div className="mt-4">
              <Link
                href="/episodes"
                className="font-mono text-sm text-accent-gold-text underline underline-offset-4"
              >
                Browse Episodes
              </Link>
            </div>
          </>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {publishedFavorites.map((fav) => (
              <Link
                key={fav.id}
                href={`/episodes/${fav.episode.slug}`}
                className="border-t-2 border-ink pt-4 pb-5 group"
              >
                {fav.episode.thumbnailUrl && (
                  <div className="relative mb-3 aspect-video w-full overflow-hidden rounded-md">
                    <Image
                      src={fixThumbnailUrl(fav.episode.thumbnailUrl)!}
                      alt=""
                      fill
                      unoptimized
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                )}
                <div className="flex items-center gap-2 mb-1">
                  {fav.episode.episodeNumber != null && (
                    <span className="font-mono text-[12px] text-accent-gold-text font-bold">
                      EP.{String(fav.episode.episodeNumber).padStart(3, "0")}
                    </span>
                  )}
                  {fav.episode.airDate && (
                    <span className="font-mono text-[12px] text-text-muted">
                      {formatDate(fav.episode.airDate)}
                    </span>
                  )}
                </div>
                <h3 className="font-mono text-xl font-medium transition-colors line-clamp-2 text-ink group-hover:text-evidence">
                  {fav.episode.title}
                </h3>
                {trustedSummary(fav.episode.summaryShort) && (
                  <p className="mt-1 text-xs text-text-muted line-clamp-2">
                    {trustedSummary(fav.episode.summaryShort)}
                  </p>
                )}
                <p className="mt-2 font-mono text-[12px] text-text-muted">
                  Saved {formatDate(fav.createdAt)}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
