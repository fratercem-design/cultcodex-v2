import Link from "next/link";
import { AppearanceControls } from "@/components/layout/appearance-controls";
import { SecretSigil } from "@/components/cards/codex/secret-sigil";

/**
 * Global content footer. Gives every page a real, crawlable link cluster:
 * archive sections (so /series and /lore are never orphaned), account/support,
 * the legal pages (Stripe requires these be easily accessible), and the
 * channels.
 *
 * Column labels are <p>, not <h2>, so they do not steal heading rank from the
 * page <h1> (WCAG 1.3.1). Screen-reader users still get the cluster via the
 * <nav aria-label>.
 */

const COLUMNS: { heading: string; links: { label: string; href: string }[] }[] = [
  {
    heading: "Archive",
    links: [
      { label: "Start here", href: "/start-here" },
      { label: "Search", href: "/search" },
      { label: "People", href: "/people" },
      { label: "Themes", href: "/explore" },
      { label: "Topics", href: "/topics" },
      { label: "Series", href: "/series" },
      // Hidden until the first WeeklyDigest row is published (2026-12-27
      // audit): the footer promoted a page that says "not ready yet".
      // The page stays live at /this-week for direct links.
      // { label: "This week", href: "/this-week" },
      { label: "Articles", href: "/articles" },
      { label: "How it is built", href: "/about/methodology" },
      { label: "Content policy", href: "/content-policy" },
    ],
  },
  {
    heading: "Myth",
    links: [
      { label: "Psychenomicon", href: "/psychenomicon" },
      { label: "The Book of the 2 Psyches", href: "/book-of-the-2-psyches.html" },
      { label: "Lore", href: "/lore" },
      { label: "Bestiary", href: "/bestiary" },
      { label: "Prophecies", href: "/prophecies" },
      { label: "Ask the Oracle", href: "/oracle" },
      { label: "Draw a card", href: "/draw" },
    ],
  },
  {
    heading: "Play",
    links: [
      { label: "Trading cards", href: "/cards" },
      { label: "The Fun Wing", href: "/fun" },
      { label: "Game show", href: "/gameshow" },
      { label: "Drama Files", href: "/drama" },
      { label: "Shop", href: "/shop" },
    ],
  },
  {
    heading: "Help",
    links: [
      { label: "Cult Master’s Guide", href: "/guide" },
      { label: "Contact", href: "/contact" },
      { label: "Submit a correction", href: "/corrections" },
      { label: "Sign in", href: "/auth/signin" },
      { label: "Account settings", href: "/settings" },
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms of service", href: "/terms" },
      { label: "Refund policy", href: "/refund" },
    ],
  },
];

const CHANNELS: { label: string; href: string }[] = [
  { label: "@CultofPsyche", href: "https://www.youtube.com/@cultofpsyche" },
  { label: "@PsychesNightmares", href: "https://www.youtube.com/@psychesnightmares" },
  { label: "@NightmareFrequenciesTV", href: "https://www.youtube.com/@nightmarefrequenciestv" },
];

export function SiteFooter() {
  const year = new Date().getUTCFullYear();

  return (
    <footer aria-label="Site footer" className="on-dark bg-press-ink text-press-paper">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 pb-10 pt-14">
        <div className="flex flex-wrap gap-x-14 gap-y-9">
          <div className="flex flex-[2_1_300px] flex-col gap-3.5">
            <p className="font-gothic text-[40px] font-semibold leading-none text-press-yellow">
              What is remembered, lives.
            </p>
            <p className="max-w-[46ch] text-base text-[#cfd3ea]">
              A community-maintained archive of Cult of Psyche. Summaries, guest names and tags come
              from AI analysis and human curation, and they can be wrong. It does not represent the
              views of anyone mentioned.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.heading} aria-label={col.heading} className="flex-[1_1_140px]">
              <p className="mb-1.5 text-base font-bold text-press-yellow">{col.heading}</p>
              <ul>
                {col.links.map((link) => {
                  const className = "flex min-h-9 items-center text-base hover:underline hover:underline-offset-4";
                  return (
                    <li key={link.href}>
                      {/* Static files in public/ are not app routes; <Link> would prefetch the whole file. */}
                      {link.href.endsWith(".html") ? (
                        <a href={link.href} className={className}>
                          {link.label}
                        </a>
                      ) : (
                        <Link href={link.href} className={className}>
                          {link.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-[#45466a] pt-6 text-base text-[#cfd3ea]">
          <p>
            © {year} Cult of Psyche{" "}
            {/* Easter egg: the door to the basement. Deliberately near-invisible. */}
            <Link
              href="/basement"
              aria-label="ψ"
              className="ml-1 select-none transition-colors duration-500 hover:text-press-yellow"
            >
              ψ
            </Link>
            {/* Codex secret: "Every page ends somewhere. Look at the very bottom." */}
            <SecretSigil code="footnote-ghost" glyph="☾" label="☾" className="ml-2 select-none" />
          </p>
          <AppearanceControls />
          <nav aria-label="Channels" className="flex flex-wrap gap-x-5">
            {CHANNELS.map((ch) => (
              <a
                key={ch.href}
                href={ch.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center hover:text-press-yellow"
              >
                {ch.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
