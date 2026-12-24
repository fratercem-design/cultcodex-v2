import Image from "next/image";
import Link from "next/link";
import { getPeopleCards, getPersonCount } from "@/lib/queries/people";
import { getPeopleAggregates, fmt } from "@/lib/queries/stats";
import { DEFAULT_PAGE_SIZE, parsePage, paginationArgs } from "@/lib/pagination";
import { collectionPageJsonLd, jsonLdScript, socialMetadata } from "@/lib/seo";
import { RegularsList } from "@/components/redesign/regulars-list";
import { PeopleMapArt } from "@/components/redesign/art";
import { Pager } from "@/components/redesign/pager";
import { cardArtUrl } from "@/lib/card-art";
import { cardsForPerson } from "@/lib/cards/person-cards";

export const revalidate = 3600;

export const metadata = {
  alternates: { canonical: "/people" },
  title: "Cult of Psyche Guests & Panelists — CultCodex",
  description: "Profiles of the hosts, recurring figures and guests of Cult of Psyche, each linked to their episodes, quotes and connections across the archive.",
  ...socialMetadata({
    title: "Cult of Psyche Guests & Panelists — CultCodex",
    description: "Explore recurring guests, hosts, and profiled voices across the Cult of Psyche archive.",
    path: "/people",
    image: { route: "/people", alt: "Voices — Every recurring figure in the Cult of Psyche archive" },
  }),
};

interface PeoplePageProps {
  searchParams: Promise<{ sort?: string; filter?: string; page?: string }>;
}

const plural = (n: number, one: string, many: string) => `${fmt(n)} ${n === 1 ? one : many}`;

export default async function PeoplePage({ searchParams }: PeoplePageProps) {
  const params = await searchParams;

  const [aggregates, hosts, regulars, guestCount] = await Promise.all([
    getPeopleAggregates(),
    getPeopleCards({ type: "host", take: 4, sort: "most" }),
    getPeopleCards({ type: "recurring", take: 200, sort: "most" }),
    getPersonCount("guest"),
  ]);
  const guestPages = Math.max(1, Math.ceil(guestCount / DEFAULT_PAGE_SIZE));
  const page = parsePage(params.page, guestPages);
  const { skip, take } = paginationArgs(page);
  const guests = await getPeopleCards({ type: "guest", take, skip, sort: "most" });

  // The archive always has people. Zero means it couldn't be read.
  const archiveUnavailable = aggregates.total === 0;
  const appearances = (p: { _count: { guestAppearances: number; mentions: number } }) => p._count.guestAppearances + p._count.mentions;
  const host = hosts[0];
  const otherHosts = hosts.slice(1);
  const guestMax = Math.max(1, ...guests.map(appearances));

  return (
    <div className="cx">
      {page === 1 && regulars.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdScript(
              collectionPageJsonLd({
                name: "People — CultCodex",
                description: metadata.description,
                path: "/people",
                items: [...hosts, ...regulars, ...guests].map((p) => ({ name: p.displayName, path: `/people/${p.slug}` })),
              })
            ),
          }}
        />
      )}
      <div className="cx-wrap" style={{ paddingTop: 48, paddingBottom: 96, display: "flex", flexDirection: "column", gap: 56 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <h1 className="cx-display cx-h1">{archiveUnavailable ? "People" : `${fmt(aggregates.total)} people`}</h1>
          <p className="cx-lede" style={{ maxWidth: "56ch" }}>
            {archiveUnavailable
              ? "The archive can\u2019t be read right now. People will be back shortly."
              : `${plural(aggregates.hosts, "host", "hosts")}, ${plural(aggregates.recurring, "regular", "regulars")}, ${plural(aggregates.guests, "guest", "guests")} and ${plural(aggregates.mentioned, "person who was", "people who were")} only talked about.`}
          </p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "48px 64px", alignItems: "flex-start" }}>
          {host && (
            <div className="cx-panel cx-on-dark" style={{ flex: "1 1 320px", background: "#d62f1f", color: "#ffffff", padding: "36px 32px", display: "flex", flexDirection: "column", gap: 14 }}>
              {cardsForPerson(host.slug).slice(0, 1).map((c) => (
                <Image key={c.slug} src={cardArtUrl(c.slug)} alt="" width={800} height={800} sizes="(max-width: 860px) 90vw, 380px" loading="eager" style={{ width: "100%", height: "auto", borderRadius: 14, marginBottom: 10 }} />
              ))}
              <p style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>The host</p>
              <h2 className="cx-display" style={{ fontSize: "clamp(72px, 8vw, 104px)", lineHeight: 0.8 }}>{host.displayName}</h2>
              {host.shortBio ? <p style={{ margin: "14px 0 0", fontSize: 19, lineHeight: 1.5 }}>{host.shortBio}</p> : null}
              <p className="cx-display" style={{ fontWeight: 600, fontSize: 44, lineHeight: 1 }}>{plural(appearances(host), "appearance", "appearances")}</p>
              <Link href={`/people/${host.slug}`} className="cx-btn cx-btn-white" style={{ alignSelf: "flex-start", minHeight: 50, padding: "0 24px" }}>
                Open profile
              </Link>
              {otherHosts.length > 0 && (
                <p style={{ margin: 0, fontSize: 17 }}>
                  Also hosting:{" "}
                  {otherHosts.map((h, i) => (
                    <span key={h.slug}>{i > 0 ? ", " : ""}<Link href={`/people/${h.slug}`}>{h.displayName}</Link></span>
                  ))}
                </p>
              )}
            </div>
          )}
          <section aria-labelledby="regulars-heading" style={{ flex: "2 1 520px", minWidth: 0, display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 id="regulars-heading" className="cx-display cx-h2-52">Regulars, by appearances</h2>
            <RegularsList
              rows={regulars.map((r) => ({ slug: r.slug, name: r.displayName, appearances: appearances(r), cardSlug: cardsForPerson(r.slug)[0]?.slug }))}
              totalPeople={fmt(aggregates.total)}
            />
          </section>
        </div>

        <Link href="/graph" className="cx-band-sky" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "28px 56px", borderRadius: 20, padding: 36, textDecoration: "none" }}>
          <PeopleMapArt />
          <span style={{ flex: "1 1 260px", display: "flex", flexDirection: "column", gap: 10 }}>
            <span className="cx-display" style={{ fontSize: 48, lineHeight: 0.95 }}>Who appeared with whom</span>
            <span style={{ fontSize: 19, lineHeight: 1.5 }}>
              The relationship map draws every shared panel across the archive. <strong className="cx-u">Open the map</strong>
            </span>
          </span>
        </Link>

        {guests.length > 0 && (
          <section aria-labelledby="guests-heading" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 id="guests-heading" className="cx-display cx-h2-52">Guests, by appearances</h2>
            <div className="cx-rows">
              {guests.map((g) => (
                <Link key={g.slug} href={`/people/${g.slug}`} className="cx-bar-row">
                  <span className="cx-bar-name">{g.displayName}</span>
                  <span className="cx-bar-track" aria-hidden="true">
                    <span className="cx-bar" style={{ width: `${(appearances(g) / guestMax) * 100}%`, background: "#d62f1f" }} />
                  </span>
                  <span className="cx-bar-n">{appearances(g)}<span className="sr-only"> appearances</span></span>
                </Link>
              ))}
            </div>
            <Pager page={page} totalPages={guestPages} href={(p) => (p > 1 ? `/people?page=${p}` : "/people")} />
            <p style={{ margin: 0, fontSize: 18 }}>
              Plus {plural(aggregates.mentioned, "person", "people")} who were only talked about.{" "}
              <Link href="/people/the-rest" style={{ fontWeight: 700, textUnderlineOffset: 4 }}>See the rest</Link>
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
