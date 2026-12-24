import type { ReactNode } from "react";

/* Band color says which part of the site a page belongs to, in the footer's
   groups: archive is yellow, myth is blue, play is red, help stays on paper. */
const TONES = {
  paper: { band: "", sub: "text-ink-2", pad: "pb-6 pt-12" },
  archive: { band: "bg-press-yellow text-press-ink", sub: "", pad: "py-12" },
  myth: { band: "on-dark bg-press-blue text-white", sub: "", pad: "py-12" },
  play: { band: "on-dark bg-press-red text-white", sub: "", pad: "py-12" },
};

interface PageHeroProps {
  title: string;
  subtitle?: ReactNode;
  tone?: keyof typeof TONES;
}

export function PageHero({ title, subtitle, tone = "paper" }: PageHeroProps) {
  const t = TONES[tone];
  return (
    <section className={t.band}>
      <div className={`mx-auto w-full max-w-7xl px-5 ${t.pad}`}>
        <h1 className="text-[clamp(44px,6.4vw,92px)] leading-[0.92]!">{title}</h1>
        {subtitle && <p className={`mt-5 max-w-[56ch] text-xl leading-normal ${t.sub}`}>{subtitle}</p>}
      </div>
    </section>
  );
}
