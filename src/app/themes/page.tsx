import Link from "next/link";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { THEMES } from "@/lib/themes";
import { ThemeArt } from "@/components/redesign/art";

export const metadata: Metadata = buildMetadata({
  title: "Themes of Cult of Psyche",
  description:
    "Tarot, consciousness, the occult, astrology, human behavior and the other territories Cult of Psyche keeps returning to, each with its episodes.",
  path: "/themes",
});

const NUMBER_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

export default function ThemesPage() {
  return (
    <div className="cx">
      <div className="cx-wrap" style={{ paddingTop: 48, paddingBottom: 96, display: "flex", flexDirection: "column", gap: 48 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <h1 className="cx-display cx-h1">{NUMBER_WORDS[THEMES.length] ?? THEMES.length} themes</h1>
          <p className="cx-lede">The territories the show keeps returning to. Each opens on its guide or on every episode that touches it.</p>
        </div>
        <ul className="cx-grid-fill" style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {THEMES.map((t) => (
            <li key={t.name} style={{ display: "flex" }}>
              <Link
                href={t.href}
                style={{ flex: 1, display: "flex", flexDirection: "column", border: "3px solid #14143a", borderRadius: 18, background: "#ffffff", padding: 12, textDecoration: "none", color: "#14143a" }}
              >
                <ThemeArt {...t.art} />
                <span style={{ padding: "16px 8px 10px", display: "flex", flexDirection: "column", gap: 8 }}>
                  <span className="cx-display" style={{ fontWeight: 600, fontSize: 34, lineHeight: 0.95 }}>{t.name}</span>
                  <span style={{ fontSize: 17, lineHeight: 1.45 }}>{t.say}</span>
                </span>
              </Link>
            </li>
          ))}
          <li style={{ display: "flex" }}>
            <Link
              href="/start-here/quiz"
              className="cx-on-dark"
              style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 24, borderRadius: 18, background: "#14143a", color: "#ffffff", padding: "28px 26px", textDecoration: "none" }}
            >
              <span className="cx-display" style={{ fontWeight: 600, fontSize: 48, lineHeight: 0.95 }}>Let the archive find you</span>
              <span style={{ fontSize: 18, lineHeight: 1.5 }}>
                Three questions and a personal way into the archive.{" "}
                <strong style={{ color: "#f6c61c", textDecoration: "underline", textUnderlineOffset: 4 }}>Find your path</strong>
              </span>
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
