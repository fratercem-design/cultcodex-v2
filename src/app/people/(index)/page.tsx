
import Image from "next/image";
import { MapArt } from "@/components/graphics/press-cards";
import { RegularsList } from "@/components/archive/regulars-list";
import { PersonCard } from "@/components/archive/person-card";
import { EmptyState } from "@/components/ui/empty-state";
import { SortFilterBar } from "@/components/archive/sort-filter-bar";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { getPeopleCards, getPersonCount, getSpecialMentions, type PeopleSort } from "@/lib/queries/people";
import { getPeopleAggregates } from "@/lib/queries/stats";
import { cardArtUrl } from "@/lib/card-art";
import { cardsForPerson } from "@/lib/cards/person-cards";
import Link from "next/link";
import {
  DEFAULT_PAGE_SIZE,
  parsePage,
  paginationArgs,
  buildPaginationMeta,
} from "@/lib/pagination";
import type { PersonType } from "@/generated/prisma/client";
import { collectionPageJsonLd, jsonLdScript, socialMetadata } from "@/lib/seo";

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

const SORT_OPTIONS = [
  { label: "A → Z", value: "az" },
  { label: "Z → A", value: "za" },
  { label: "Most Appearances", value: "most" },
  { label: "Most Lore", value: "lore" },
];

const FILTER_OPTIONS = [
  { label: "Host", value: "host" },
  { label: "Recurring", value: "recurring" },
  { label: "Guest (profiled)", value: "guest" },
];

// How many special mentions to show inline before truncating
const MENTIONS_PREVIEW = 40;

// Default view is sectioned by role. Hosts and recurring cast are small sets
// shown whole; guests are a long tail, so only the most-seen show here and
// the rest are one click away under the Guest filter.
const SECTION_TAKE = { host: 50, recurring: 200, guest: 24 } as const;
const SECTIONS = ["host", "recurring", "guest"] as const;

type PersonCardRow = Awaited<ReturnType<typeof getPeopleCards>>[number];

const appearances = (person: PersonCardRow) => person._count.guestAppearances + person._count.mentions;

function PeopleGrid({ people }: { people: PersonCardRow[] }) {
  return (
    <div className="grid gap-x-10 border-t-3 border-ink sm:grid-cols-2">
      {people.map((person) => (
        <PersonCard
          key={person.id}
          person={{
            displayName: person.displayName,
            slug: person.slug,
            shortBio: person.shortBio,
            loreSummary: person.loreSummary,
            avatarUrl: person.avatarUrl,
            personType: person.personType,
            appearanceCount: appearances(person),
          }}
        />
      ))}
    </div>
  );
}

interface PeoplePageProps {
  searchParams: Promise<{ sort?: string; filter?: string; page?: string }>;
}

export default async function PeoplePage({ searchParams }: PeoplePageProps) {
  const params = await searchParams;
  // Default = Most Appearances: surfaces the actual cast, not the alphabet.
  const currentSort = params.sort ?? "most";
  const currentFilter = params.filter;

  const typeFilter =
    currentFilter && currentFilter !== "all"
      ? (currentFilter as PersonType)
      : undefined;

  const [totalCount, aggregates, specialMentions] = await Promise.all([
    getPersonCount(typeFilter),
    getPeopleAggregates(),
    // Only fetch special mentions on the unfiltered default view
    typeFilter ? Promise.resolve([]) : getSpecialMentions(),
  ]);
  const page = parsePage(params.page, Math.ceil(totalCount / DEFAULT_PAGE_SIZE));
  const { skip, take } = paginationArgs(page);

  // Sorting is DB-level (peopleOrderBy) so it spans the whole result set —
  // the old in-memory sort here only reordered the already-paginated slice.
  const validSorts = ["az", "za", "most", "lore"] as const;
  const sortMode = (validSorts as readonly string[]).includes(currentSort)
    ? (currentSort as PeopleSort)
    : "most";
  const [sorted, ...sectionRows] = await Promise.all([
    typeFilter ? getPeopleCards({ take, skip, type: typeFilter, sort: sortMode }) : Promise.resolve([]),
    ...SECTIONS.map((type) =>
      typeFilter ? Promise.resolve([]) : getPeopleCards({ take: SECTION_TAKE[type], type, sort: sortMode }),
    ),
  ]);
  // Counts use the same profiled filter as the lists, so "All N" matches what the filter shows.
  const [hostCount, recurringCount, guestCount] = typeFilter
    ? [0, 0, 0]
    : await Promise.all(SECTIONS.map((type) => getPersonCount(type)));
  const sectionCounts = { host: hostCount, recurring: recurringCount, guest: guestCount };

  const paginationMeta = buildPaginationMeta(page, take, totalCount);

  // The archive always has people. Zero means it couldn't be read (wrong or
  // unreachable database), so say that instead of rendering an empty directory.
  const archiveUnavailable = aggregates.total === 0;

  const [hosts, regulars, guests] = sectionRows;
  // The default sort is by appearances, so the first host is the main one.
  const [mainHost, ...otherHosts] = hosts;

  const mentionsPreview = specialMentions.slice(0, MENTIONS_PREVIEW);
  const mentionsOverflow = specialMentions.length - mentionsPreview.length;

  return (
    <>
    {page === 1 && (sorted.length > 0 || sectionRows.some((r) => r.length > 0)) && (
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            collectionPageJsonLd({
              name: "People — CultCodex",
              description: metadata.description,
              path: "/people",
              items: (typeFilter ? sorted : sectionRows.flat()).map((p) => ({ name: p.displayName, path: `/people/${p.slug}` })),
            })
          ),
        }}
      />
    )}
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-12">
      <h1 className="heading-1">
        {archiveUnavailable ? "People" : `${aggregates.total.toLocaleString("en-US")} people`}
      </h1>
      {!archiveUnavailable && (
        <p className="mt-6 max-w-[52ch] text-xl leading-normal">
          {aggregates.hosts.toLocaleString("en-US")} {aggregates.hosts === 1 ? "host" : "hosts"},{" "}
          {aggregates.recurring.toLocaleString("en-US")} regulars, {aggregates.guests.toLocaleString("en-US")} guests and{" "}
          {aggregates.mentioned.toLocaleString("en-US")} people who were only talked about.
        </p>
      )}
      <div className="mt-6">
        <SortFilterBar
          basePath="/people"
          sortOptions={SORT_OPTIONS}
          currentSort={currentSort}
          filterLabel="Show"
          filterOptions={FILTER_OPTIONS}
          currentFilter={currentFilter}
        />
      </div>

      {archiveUnavailable ? (
        <EmptyState
          message="The archive can't be read right now"
          suggestion="People will be back shortly. Try again in a few minutes."
        />
      ) : typeFilter ? (
        <div className="mt-8">
          {sorted.length === 0 ? (
            <EmptyState message="No people match the current filters" />
          ) : (
            <>
              <PeopleGrid people={sorted} />
              <PaginationControls meta={paginationMeta} basePath="/people" />
            </>
          )}
        </div>
      ) : (
        <>
          <div className="mt-10 flex flex-wrap items-start gap-x-16 gap-y-12">
            {mainHost && (
              <section
                id="host"
                aria-labelledby="host-heading"
                className="on-dark min-w-0 flex-1 basis-80 rounded-[20px] bg-press-red px-7 py-9 text-white"
              >
                {cardsForPerson(mainHost.slug).slice(0, 1).map((c) => (
                  <Image key={c.slug} src={cardArtUrl(c.slug)} alt="" width={800} height={800} sizes="(max-width: 860px) 90vw, 380px" loading="eager" className="mb-6 h-auto w-full rounded-[14px]" />
                ))}
                <p className="text-lg font-semibold">The host</p>
                <h2 id="host-heading" className="mt-3 break-words text-[clamp(64px,8vw,104px)] leading-[0.8]">
                  {mainHost.displayName}
                </h2>
                {mainHost.shortBio && <p className="mt-6 line-clamp-6 text-[19px] leading-normal">{mainHost.shortBio}</p>}
                <p className="mt-4 font-gothic text-[44px] font-semibold leading-none">
                  {appearances(mainHost).toLocaleString("en-US")} appearances
                </p>
                <Link
                  href={`/people/${mainHost.slug}`}
                  className="press-btn mt-6 bg-white text-press-ink hover:bg-press-yellow"
                >
                  Open profile
                </Link>
                {otherHosts.length > 0 && (
                  <p className="mt-6 text-[17px] leading-relaxed">
                    Also hosted by{" "}
                    {otherHosts.slice(0, 5).map((h, i) => (
                      <span key={h.id}>
                        {i > 0 && ", "}
                        <Link href={`/people/${h.slug}`} className="font-semibold underline underline-offset-4">
                          {h.displayName}
                        </Link>
                      </span>
                    ))}
                    {sectionCounts.host > 6 && (
                      <>
                        {" "}
                        and{" "}
                        <Link href="/people?filter=host" className="font-semibold underline underline-offset-4">
                          {sectionCounts.host - 6} more
                        </Link>
                      </>
                    )}
                    .
                  </p>
                )}
              </section>
            )}
            {regulars.length > 0 && (
              <RegularsList
                people={regulars.map((p) => ({ slug: p.slug, name: p.displayName, count: appearances(p), cardSlug: cardsForPerson(p.slug)[0]?.slug }))}
                totalPeople={aggregates.total}
                byAppearances={sortMode === "most"}
              />
            )}
          </div>

          <Link
            href="/graph"
            className="group mt-14 flex flex-wrap items-center gap-x-14 gap-y-7 rounded-[20px] bg-press-pale p-7 text-press-ink sm:p-9"
          >
            <MapArt className="h-auto min-w-0 max-w-[380px] flex-1 basis-64" />
            <span className="flex-1 basis-64">
              <span className="block font-gothic text-5xl font-bold leading-[0.95]">Who appeared with whom</span>
              <span className="mt-2.5 block text-[19px] leading-normal">
                The relationship map draws every shared panel across the archive.{" "}
                <strong className="underline underline-offset-4 group-hover:text-press-blue">Open the map</strong>
              </span>
            </span>
          </Link>

          {guests.length > 0 && (
            <section id="guest" aria-labelledby="guest-heading" className="mt-16 scroll-mt-6">
              <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
                <h2 id="guest-heading" className="text-[52px] leading-none">
                  Guests
                </h2>
                {sectionCounts.guest > guests.length && (
                  <Link href={`/people?filter=guest&sort=${sortMode}`} className="press-link text-lg font-bold">
                    See all {sectionCounts.guest.toLocaleString("en-US")}
                  </Link>
                )}
              </div>
              <PeopleGrid people={guests} />
            </section>
          )}
        </>
      )}

      {!typeFilter && mentionsPreview.length > 0 && (
        <section id="mentions" aria-labelledby="mentions-heading" className="mt-16 scroll-mt-6 border-t-3 border-ink pt-7">
          <h2 id="mentions-heading" className="text-[44px] leading-none">
            Talked about
          </h2>
          <p className="mt-3 text-lg text-ink-2">
            {specialMentions.length.toLocaleString("en-US")} celebrities, one-off guests and passing names without a
            profile of their own.
          </p>
          <p className="mt-4 text-lg leading-loose">
            {mentionsPreview.map((p) => p.displayName).join(", ")}
            {". "}
            <Link href="/people/the-rest" className="press-link font-bold">
              {mentionsOverflow > 0 ? `${mentionsOverflow.toLocaleString("en-US")} more` : "Read their entry"}
            </Link>
          </p>
        </section>
      )}
    </div>
    </>
  );
}
