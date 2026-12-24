import { fmtEpisodeCount } from "@/lib/queries/stats";
import { parsePage } from "@/lib/pagination";
import type { Metadata } from "next";

const SITE_NAME = "CultCodex";
const PRODUCTION_URL = "https://cultcodex.me";
// Guard against localhost leaking into canonical/OG URLs via a build-time env var.
// If NEXT_PUBLIC_SITE_URL is unset, empty, OR points to localhost/127.0.0.1, fall
// back to prod. Exported as the single source of truth for absolute site URLs —
// import this rather than reading NEXT_PUBLIC_SITE_URL directly.
export const SITE_URL = (() => {
  const url = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (!url || /localhost|127\.0\.0\.1|0\.0\.0\.0/.test(url)) return PRODUCTION_URL;
  return url;
})();

/**
 * Minimum linked episodes for an auto-generated topic or lore page to be worth
 * indexing. Below this the page is little more than the site chrome plus a
 * title — ~24k such pages were in the sitemap, outnumbering the substantive
 * episode and people pages 5:1 and diluting crawl budget. Pages under the
 * threshold stay live and linked (`follow`), they just stop competing for
 * index slots. Shared by the sitemap and the per-page metadata so the two
 * never disagree about what is indexable.
 */
export const THIN_PAGE_MIN_EPISODES = 2;

export function isThinPage(episodeCount: number): boolean {
  return episodeCount < THIN_PAGE_MIN_EPISODES;
}

/** `robots` metadata for a generated page: noindex when thin, default otherwise. */
export function thinPageRobots(episodeCount: number): Pick<Metadata, "robots"> {
  return isThinPage(episodeCount) ? { robots: { index: false, follow: true } } : {};
}

/**
 * Serialize an object for embedding in a <script type="application/ld+json">.
 * Escapes `<`, `>` and `&` to their \uXXXX forms so a value containing
 * `</script>` (or other HTML) cannot break out of the script block — plain
 * JSON.stringify does NOT do this, which would be an XSS vector for any
 * user/CMS-sourced field. The escapes remain valid JSON.
 */
export function jsonLdScript(obj: Record<string, unknown>): string {
  return JSON.stringify(obj)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/** Convert a "HH:MM:SS" / "MM:SS" duration string to ISO-8601 (e.g. PT1H2M3S). */
function toIso8601Duration(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined;
  const parts = raw.trim().split(":").map((p) => parseInt(p, 10));
  if (parts.some((n) => Number.isNaN(n))) return undefined;
  let h = 0, m = 0, s = 0;
  if (parts.length === 3) [h, m, s] = parts;
  else if (parts.length === 2) [m, s] = parts;
  else if (parts.length === 1) [s] = parts;
  else return undefined;
  if (h === 0 && m === 0 && s === 0) return undefined;
  return `PT${h ? `${h}H` : ""}${m ? `${m}M` : ""}${s ? `${s}S` : ""}`;
}

export interface EpisodeJsonLdInput {
  title: string;
  slug: string;
  description?: string | null;
  airDate?: Date | null;
  thumbnailUrl?: string | null;
  youtubeVideoId?: string | null;
  duration?: string | null;
  transcript?: string | null;
}

/**
 * Build a schema.org VideoObject for an episode page. Surfaced to Google so
 * episodes can appear in video search results and rich snippets.
 * Returns a plain object intended for a <script type="application/ld+json">.
 */
export function episodeJsonLd(ep: EpisodeJsonLdInput): Record<string, unknown> {
  const url = `${SITE_URL}/episodes/${ep.slug}`;
  const isoDuration = toIso8601Duration(ep.duration);

  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: ep.title,
    description:
      ep.description?.trim() || `An episode from the Cult of Psyche archive: ${ep.title}.`,
    ...(ep.thumbnailUrl ? { thumbnailUrl: [ep.thumbnailUrl] } : {}),
    ...(ep.airDate ? { uploadDate: ep.airDate.toISOString() } : {}),
    ...(isoDuration ? { duration: isoDuration } : {}),
    ...(ep.transcript ? { transcript: ep.transcript } : {}),
    ...(ep.youtubeVideoId
      ? {
          embedUrl: `https://www.youtube.com/embed/${ep.youtubeVideoId}`,
          contentUrl: `https://www.youtube.com/watch?v=${ep.youtubeVideoId}`,
        }
      : {}),
    url,
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}

type BuildMetadataInput = {
  title: string;
  description?: string | null;
  path: string;
  /** Optional path or URL to an OG image. Path-relative is normalized to SITE_URL. */
  image?: string | null;
};

/**
 * Build a schema.org BreadcrumbList for a page.
 * The last item should have url = the current page URL.
 * All items except the current page should have a url.
 */
export interface BreadcrumbItem {
  name: string;
  url?: string;
}

export function breadcrumbListJsonLd(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      ...(item.url ? { item: item.url } : {}),
    })),
  };
}

/**
 * Convenience for the common Home > Section > Page detail breadcrumb.
 * Builds absolute URLs from SITE_URL so callers pass paths only.
 */
export function detailBreadcrumbJsonLd(
  section: { name: string; path: string },
  page: { name: string; path: string }
): Record<string, unknown> {
  return breadcrumbListJsonLd([
    { name: "Home", url: SITE_URL },
    { name: section.name, url: `${SITE_URL}${section.path}` },
    { name: page.name, url: `${SITE_URL}${page.path}` },
  ]);
}

export function organizationJsonLd(episodeCount?: number): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    // 512x512, 36 KB. /logo.jpg is a 307 KB source kept for next/image, which
    // downscales it per use. Raw references like this one and the magic-link
    // email pay the full weight, so they point at the derived file instead.
    logo: `${SITE_URL}/logo-512.jpg`,
    description:
      `The definitive intelligence archive for the Cult of Psyche. ${fmtEpisodeCount(episodeCount ?? 0)} episodes indexed with full transcripts, AI psychological breakdowns, guest profiles, and behavioral pattern maps.`,
    sameAs: [
      "https://www.youtube.com/@CultofPsyche",
      "https://www.youtube.com/@psychesnightmares",
      "https://www.youtube.com/@nightmarefrequenciestv",
    ],
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function faqPageJsonLd(items: FaqItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}


export interface ArticleJsonLdInput {
  title: string;
  description?: string | null;
  slug: string;
  path: string;
  datePublished?: Date | null;
  dateModified?: Date | null;
  image?: string | null;
  authorName?: string;
}

/** Build a schema.org Article for report and lore pages. */
export function articleJsonLd(a: ArticleJsonLdInput): Record<string, unknown> {
  const url = `${SITE_URL}${a.path}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description?.trim() || `${a.title} — CultCodex archive entry.`,
    url,
    ...(a.image ? { image: a.image.startsWith("http") ? a.image : `${SITE_URL}${a.image}` } : {}),
    ...(a.datePublished ? { datePublished: a.datePublished.toISOString() } : {}),
    ...(a.dateModified ? { dateModified: a.dateModified.toISOString() } : {}),
    author: {
      "@type": a.authorName ? "Person" : "Organization",
      name: a.authorName ?? SITE_NAME,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
  };
}

export interface ItemListEntry {
  name: string;
  /** Path (e.g. "/people/alice") or absolute URL. */
  path: string;
}

/**
 * Build a schema.org CollectionPage wrapping an ItemList for index/listing
 * pages (people, topics, quotes, lore, reports). Surfaces the listing as a
 * structured collection so crawlers understand it indexes many entities
 * rather than being a single document. `items` should be the visible set on
 * the page — keep it bounded (the first page) rather than the whole corpus.
 */
export function collectionPageJsonLd(opts: {
  name: string;
  description?: string | null;
  path: string;
  items: ItemListEntry[];
}): Record<string, unknown> {
  const url = `${SITE_URL}${opts.path}`;
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: opts.name,
    ...(opts.description?.trim() ? { description: opts.description.trim() } : {}),
    url,
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: opts.items.length,
      itemListElement: opts.items.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        url: item.path.startsWith("http") ? item.path : `${SITE_URL}${item.path}`,
      })),
    },
  };
}

export const OG_LOCALE = "en_US";

/**
 * Open Graph and Twitter tags for a page whose social copy differs from the
 * site default. Next replaces a parent's `openGraph` object wholesale instead
 * of merging it, so a page that sets only a description would lose the site
 * name, locale and image. This fills them in.
 *
 * The image must be named explicitly. A generated `opengraph-image` file only
 * beats config in its own segment, and the listing pages live one segment
 * down in `(index)/`, so any image given here replaces the parent's. `route`
 * is the segment whose opengraph-image and twitter-image files to use; the
 * default is the root pair, which these pages used before they set their own
 * social tags.
 */
export function socialMetadata({
  title,
  description,
  path,
  image = { route: "", alt: "CultCodex — The Cult of Psyche Archive" },
}: {
  title: string;
  description: string;
  path: string;
  image?: { route: string; alt: string };
}): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: OG_LOCALE,
      type: "website",
      images: [{ url: `${image.route}/opengraph-image`, width: 1200, height: 630, alt: image.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: `${image.route}/twitter-image`, alt: image.alt }],
    },
  };
}

const META_DESCRIPTION_MAX = 155;
const EPISODE_META_SUFFIX = " Transcript and timestamps on CultCodex.";

/** Cut at the last sentence end, else the last word, that fits in `max`. */
function clipAtBoundary(text: string, max: number): string {
  if (text.length <= max) return text;
  const head = text.slice(0, max + 1);
  const sentenceEnd = Math.max(head.lastIndexOf(". "), head.lastIndexOf("! "), head.lastIndexOf("? "));
  // Only keep a whole sentence if it carries most of the budget; a short first
  // sentence followed by a clipped second one reads better than a stub.
  if (sentenceEnd >= max * 0.6) return head.slice(0, sentenceEnd + 1);
  const space = head.lastIndexOf(" ", max - 1);
  return `${head.slice(0, space > 0 ? space : max - 1).replace(/[\s,;:—-]+$/, "")}…`;
}

/**
 * Search-result description for an episode page. Summaries run to ~250
 * characters and get truncated or rewritten by Google, so keep the summary's
 * opening, which names the episode's specific subject, within ~155
 * characters. The transcript note is appended only when there is room.
 */
export function episodeMetaDescription(title: string, summary: string | null | undefined): string {
  // Many AI summaries open with "In this episode, …", which spends the start
  // of the snippet on filler; drop it so the subject leads.
  const text = summary
    ?.replace(/\s+/g, " ")
    .trim()
    .replace(/^in this (episode|stream),?\s+/i, "")
    .replace(/^./, (c) => c.toUpperCase());
  if (!text) {
    return clipAtBoundary(
      `Watch ${title} from Cult of Psyche. Browse the transcript, timestamps, guests and related archive entries.`,
      META_DESCRIPTION_MAX,
    );
  }
  const clipped = clipAtBoundary(text, META_DESCRIPTION_MAX);
  const withSuffix = /[.!?]$/.test(clipped) ? clipped + EPISODE_META_SUFFIX : null;
  return withSuffix && withSuffix.length <= META_DESCRIPTION_MAX ? withSuffix : clipped;
}

/** Clip any meta description to the length Google shows, at a boundary. */
export function clipMetaDescription(text: string): string {
  return clipAtBoundary(text.replace(/\s+/g, " ").trim(), META_DESCRIPTION_MAX);
}

/**
 * Title for a person page, before buildMetadata adds the site suffix. Names
 * the show so a search for a guest's name plus "Cult of Psyche" matches, and
 * the episode count tells the searcher the page has substance.
 */
export function personMetaTitle(name: string, appearanceCount: number): string {
  if (appearanceCount <= 0) return `${name} on Cult of Psyche`;
  const n = appearanceCount.toLocaleString("en-US");
  return `${name} on Cult of Psyche — ${n} Episode${appearanceCount === 1 ? "" : "s"}`;
}

/**
 * Description for a person page. Leads with the bio, which is what a searcher
 * wants to read, and keeps the appearance count after it, within ~155 chars.
 */
export function personMetaDescription({
  name,
  typeLabel,
  appearanceCount,
  bio,
}: {
  name: string;
  typeLabel: string;
  appearanceCount: number;
  bio: string | null | undefined;
}): string {
  const count = appearanceCount > 0
    ? `${appearanceCount.toLocaleString("en-US")} appearance${appearanceCount === 1 ? "" : "s"} in the Cult of Psyche archive`
    : "Featured in the Cult of Psyche archive";
  const text = bio?.replace(/\s+/g, " ").trim();
  if (!text) {
    return clipMetaDescription(`${name}, ${typeLabel}: ${count}. Profile, quotes and episodes on CultCodex.`);
  }
  const lead = /[.!?]$/.test(text) ? text : `${text}.`;
  const withCount = `${lead} ${count}.`;
  return withCount.length <= META_DESCRIPTION_MAX ? withCount : clipMetaDescription(lead);
}

// Query parameters that change what /episodes shows other than the page number.
const EPISODE_VIEW_PARAMS = ["month", "day", "sort", "filter", "view", "era", "person", "topic", "transcript"];

/**
 * Canonical path for the /episodes list. A plain page of the list points at
 * itself (page 1 at /episodes), as Google asks of paginated series; pointing
 * every page at page 1 told Google to drop the rest, and it indexed them
 * anyway. Filtered, sorted and calendar views collapse to /episodes.
 * Parameters the page ignores, such as the ?series= old links still carry,
 * leave the canonical alone.
 */
export function episodesListCanonical(
  params: Record<string, string | string[] | undefined>,
  totalPages?: number,
): string {
  if (EPISODE_VIEW_PARAMS.some((k) => params[k] !== undefined && params[k] !== "")) return "/episodes";
  const raw = params.page;
  // Clamp as the page does, so a page past the end names the last page it renders.
  const page = parsePage(typeof raw === "string" ? raw : undefined, totalPages);
  return page > 1 ? `/episodes?page=${page}` : "/episodes";
}

export function buildMetadata({
  title,
  description,
  path,
  image,
}: BuildMetadataInput): Metadata {
  const cleanDescription =
    description?.trim() || "The living archive of the Cult of Psyche.";

  const url = `${SITE_URL}${path}`;
  const imageUrl = image
    ? image.startsWith("http")
      ? image
      : `${SITE_URL}${image}`
    : undefined;

  const images = imageUrl
    ? [{ url: imageUrl, width: 1200, height: 630 }]
    : undefined;

  return {
    title: `${title} — ${SITE_NAME}`,
    description: cleanDescription,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${title} — ${SITE_NAME}`,
      description: cleanDescription,
      url,
      siteName: SITE_NAME,
      locale: OG_LOCALE,
      type: "article",
      ...(images ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} — ${SITE_NAME}`,
      description: cleanDescription,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
  };
}
