import Link from "next/link";

const GROUPS = [
  {
    name: "Myth",
    links: [
      ["Psychenomicon", "/psychenomicon"],
      ["Lore", "/lore"],
      ["Bestiary", "/bestiary"],
      ["Prophecies", "/prophecies"],
      ["Draw a card", "/draw"],
    ],
  },
  {
    name: "Play",
    links: [
      ["The Fun Wing", "/fun"],
      ["Game show", "/gameshow"],
      ["Articles", "/articles"],
      ["Shop", "/shop"],
    ],
  },
  {
    name: "The archive",
    links: [
      ["Start here", "/start-here"],
      ["How it is built", "/about/methodology"],
      ["Submit a correction", "/corrections"],
      ["Content policy", "/content-policy"],
      ["Contact", "/contact"],
    ],
  },
] as const;

const CHANNELS = [
  ["@CultofPsyche", "https://www.youtube.com/@cultofpsyche"],
  ["@PsychesNightmares", "https://www.youtube.com/@psychesnightmares"],
  ["@NightmareFrequenciesTV", "https://www.youtube.com/@nightmarefrequenciestv"],
] as const;

/**
 * Footer from the redesign canvas. The base row (legal pages, community,
 * channels) is not on the canvas: those pages were linked from the old footer
 * and must stay reachable from every page.
 */
export function SiteFooter() {
  return (
    <footer className="cx-footer" aria-label="Site footer">
      <div className="cx-wrap cx-footer-inner">
        <div className="cx-footer-cols">
          <div style={{ flex: "2 1 320px", display: "flex", flexDirection: "column", gap: 14 }}>
            <p className="cx-footer-motto">What is remembered, lives.</p>
            <p className="cx-footer-note">
              A community-maintained archive of Cult of Psyche. Summaries, guest names and tags come from AI
              analysis and human curation, and they can be wrong. It does not represent the views of anyone
              mentioned.
            </p>
          </div>
          {GROUPS.map((g) => (
            <nav key={g.name} aria-label={g.name} className="cx-footer-group">
              <p className="cx-footer-group-name">{g.name}</p>
              {g.links.map(([label, href]) => (
                <Link key={href} href={href}>
                  {label}
                </Link>
              ))}
            </nav>
          ))}
        </div>
        <div className="cx-footer-base">
          <nav aria-label="Legal and community">
            <Link href="/join">Join the community</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/refund">Refunds</Link>
            <Link href="/settings">Account settings</Link>
          </nav>
          <nav aria-label="Channels">
            {CHANNELS.map(([label, href]) => (
              <a key={href} href={href} rel="noopener noreferrer" target="_blank">
                {label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
