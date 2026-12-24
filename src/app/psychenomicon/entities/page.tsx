export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { isSubscribed } from "@/lib/subscription";
import {
  EntityNetworkGraph,
  type NetworkNode,
  type NetworkEdge,
} from "@/components/psychenomicon/entity-network-graph";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const revalidate = 300;

export const metadata: Metadata = {
  alternates: { canonical: "/psychenomicon/entities" },
  title: "Entity Network — Psychenomicon — CultCodex",
  description: "All tracked entities and their co-appearance relationships across Psychenomicon chapters.",
};

export default async function EntitiesPage() {
  const user = await getCurrentUser();
  const canRead = user ? await isSubscribed(user.id).catch(() => false) : false;
  const isAdmin = user?.role === "admin";

  if (!canRead) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <div className="space-y-4 px-4">
          <p className="text-xl font-bold text-ink">Initiate only</p>
          <p className="font-display text-xl font-bold text-text-primary">Entity network sealed.</p>
          <Link href="/premium#access" className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale gap-2">
            Become Initiate+
          </Link>
        </div>
      </div>
    );
  }

  // The roster holds ~1,500 entities — far too many to graph or render at
  // once. Show the most-connected entities (by appearance count); the
  // network graph and grid both operate on this bounded, relevant set.
  const TOP_N = 60;
  const [totalEntities, entities] = await Promise.all([
    prisma.psychenomiconEntity.count().catch(() => 0),
    prisma.psychenomiconEntity.findMany({
      orderBy: { appearances: { _count: "desc" } },
      take: TOP_N,
      select: {
        id: true,
        slug: true,
        name: true,
        primaryArchetype: true,
        status: true,
        personSlug: true,
        behaviorPatterns: true,
        _count: { select: { appearances: true } },
        appearances: {
          select: { chapterId: true },
        },
        archetypeEvents: {
          orderBy: { chapterNumber: "desc" },
          take: 1,
          select: { primaryArchetype: true, chapterNumber: true },
        },
      },
    }).catch(() => []),
  ]);

  // Batch-fetch person avatars for entities with a linked person
  const personSlugs = entities.map((e) => e.personSlug).filter(Boolean) as string[];
  const personAvatars = personSlugs.length > 0
    ? await prisma.person.findMany({
        where: { slug: { in: personSlugs } },
        select: { slug: true, avatarUrl: true },
      }).catch(() => [])
    : [];
  const avatarMap = Object.fromEntries(personAvatars.map((p) => [p.slug, p.avatarUrl]));

  // Build network graph data
  const nodes: NetworkNode[] = entities.map((e) => ({
    id: e.id,
    slug: e.slug,
    name: e.name,
    primaryArchetype: e.primaryArchetype,
    status: e.status,
    appearanceCount: e._count.appearances,
    personSlug: e.personSlug,
    avatarUrl: e.personSlug ? avatarMap[e.personSlug] : null,
  }));

  // Compute co-appearance edges: two entities connected if they share chapters
  const chapterEntityMap: Record<string, string[]> = {};
  for (const entity of entities) {
    for (const ap of entity.appearances) {
      if (!chapterEntityMap[ap.chapterId]) chapterEntityMap[ap.chapterId] = [];
      chapterEntityMap[ap.chapterId].push(entity.id);
    }
  }

  const edgeMap: Record<string, number> = {};
  for (const entityIds of Object.values(chapterEntityMap)) {
    for (let i = 0; i < entityIds.length; i++) {
      for (let j = i + 1; j < entityIds.length; j++) {
        const key = [entityIds[i], entityIds[j]].sort().join("||");
        edgeMap[key] = (edgeMap[key] ?? 0) + 1;
      }
    }
  }

  const edges: NetworkEdge[] = Object.entries(edgeMap).map(([key, strength]) => {
    const [sourceId, targetId] = key.split("||");
    return { sourceId, targetId, strength };
  });

  const STATUS_STYLES: Record<string, string> = {
    active:  "border-accent-violet/30 text-accent-violet-text",
    evolved: "border-accent-gold/30 text-accent-gold-text",
    dormant: "border-border text-text-muted",
  };

  return (
    <div className="min-h-screen bg-void">
      <header className="border-b border-accent-violet/20 py-10 px-4">
        <div className="max-w-5xl space-y-2">
          <p className="font-mono text-[12px] uppercase text-accent-violet-text">ψ PSYCHENOMICON · ENTITIES ψ</p>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h1 className="font-display font-bold text-[clamp(44px,6.4vw,92px)]">Entity Network</h1>
            <Link
              href="/psychenomicon/archetypes"
              className="font-mono text-[12px] text-accent-violet-text hover:text-accent-violet-text transition-colors underline underline-offset-4"
            >
              Archetype atlas
            </Link>
          </div>
          <p className="text-xs text-text-muted">
            {nodes.length > 0
              ? `${totalEntities.toLocaleString("en-US")} entities tracked · showing the ${nodes.length} most-connected · ${edges.length} relationship edges`
              : "No entities recorded yet."
            }
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 space-y-10">
        {nodes.length === 0 ? (
          <div className="py-20 space-y-6">
            <p className="font-mono text-4xl text-accent-violet-text">ψ</p>
            <p className="text-xl font-bold text-ink">No entities recorded</p>
          <p className="text-sm text-text-muted leading-relaxed max-w-sm">
              Entities are extracted automatically when Psychenomicon chapters are generated. Each significant person becomes a tracked entity with archetype evolution, radar traits, and chapter appearances.
            </p>
            {isAdmin ? (
              <Link
                href="/admin/psychenomicon"
                className="press-btn bg-press-ink text-white hover:bg-press-blue gap-2"
              >
                Generate Chapters
              </Link>
            ) : (
              <p className="font-mono text-[12px] text-text-muted uppercase">
                Entities will appear as chapters are processed.
              </p>
            )}
            <Link href="/psychenomicon" className="block font-mono text-[12px] text-text-muted hover:text-accent-violet-text transition-colors">
              ← Return to Psychenomicon
            </Link>
          </div>
        ) : (
        <>
        {/* Network graph */}
        {nodes.length > 1 && (
          <EntityNetworkGraph nodes={nodes} edges={edges} width={700} height={420} />
        )}

        {/* Entity grid */}
        <div className="space-y-3">
          <p className="text-xl font-bold text-ink">Most connected entities</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {entities.map((e) => {
              const latestEvent = e.archetypeEvents[0];
              const avatar = e.personSlug ? avatarMap[e.personSlug] : null;
              return (
                <Link
                  key={e.slug}
                  href={`/psychenomicon/entities/${e.slug}`}
                  className="border-t-2 border-ink pt-4 pb-5 group space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {avatar ? (
                        <Image
                          src={avatar}
                          alt=""
                          width={28}
                          height={28}
                          className="h-7 w-7 rounded-full object-cover flex-shrink-0 border border-border group-hover:border-accent-violet/40 transition-colors"
                        />
                      ) : (
                        <div className="h-7 w-7 rounded-full flex-shrink-0 border border-border bg-accent-violet/10 flex items-center justify-center">
                          <span className="font-mono text-[12px] text-accent-violet-text">ψ</span>
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-bold text-text-primary group-hover:text-accent-violet-text transition-colors truncate">
                          {e.name}
                        </p>
                        {e.primaryArchetype && (
                          <p className="font-mono text-[12px] text-accent-violet-text mt-0.5">{e.primaryArchetype}</p>
                        )}
                      </div>
                    </div>
                    <span className="rounded-md bg-elevated px-2 py-0.5 text-[15px] font-semibold text-ink first-letter:uppercase flex-shrink-0">
                      {e.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[12px] font-mono text-text-muted">
                    <span>{e._count.appearances} chapter{e._count.appearances !== 1 ? "s" : ""}</span>
                    {latestEvent && (
                      <span className="text-accent-gold-text">
                        CH.{String(latestEvent.chapterNumber).padStart(3, "0")} → {latestEvent.primaryArchetype}
                      </span>
                    )}
                  </div>

                  {e.behaviorPatterns.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {e.behaviorPatterns.slice(0, 2).map((p) => (
                        <span key={p} className="rounded-md bg-elevated px-2 py-0.5 text-[15px] font-semibold text-ink first-letter:uppercase">
                          {p}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Archive profile cross-link */}
                  {e.personSlug && (
                    <p className="font-mono text-[12px] text-accent-gold-text group-hover:text-accent-gold-text/80 transition-colors">
                      ◈ archive profile
                    </p>
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        <Link href="/psychenomicon" className="block font-mono text-[12px] text-text-muted hover:text-accent-violet-text transition-colors">
          ← Return to Psychenomicon
        </Link>
        </>
        )}
      </div>
    </div>
  );
}
