import Image from "next/image";
import { CardFan } from "@/components/ui/card-fan";
import { SacredGeometryOverlay, FloatingParticles } from "@/components/graphics/sacred-geometry";
import { cardsForHeader } from "@/lib/card-art";

interface PageHeroProps {
  title: string;
  subtitle?: string;
  backgroundImage: string;
  label?: string;
}

export function PageHero({ title, subtitle, backgroundImage, label }: PageHeroProps) {
  const cards = cardsForHeader(backgroundImage);
  return (
    <section className="relative flex min-h-[160px] sm:min-h-[200px] items-end overflow-hidden">
      <Image
        src={backgroundImage}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-void via-black/60 to-black/40" />
      <SacredGeometryOverlay />
      <FloatingParticles count={8} />
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col-reverse gap-3 px-4 pb-6 pt-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <div className="min-w-0">
          {label && (
            <p
              className="mb-1.5 font-mono text-[12px] uppercase tracking-[0.12em]"
              style={{ color: "var(--neon)", textShadow: "var(--glow-neon)" }}
            >
              {"// "}{label}
            </p>
          )}
          <h1 className="font-serif text-2xl sm:text-3xl font-black tracking-tight text-accent-gold drop-shadow-md">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 font-mono text-sm text-accent-cyan">{subtitle}</p>
          )}
        </div>
        {cards.length > 0 && <CardFan slugs={cards} eager className="shrink-0 self-end sm:pr-2" />}
      </div>
    </section>
  );
}
