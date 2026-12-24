import Image from "next/image";
import type { ReactNode } from "react";
import { StatusBadge, type BadgeVariant } from "@/components/ui/status-badge";

interface HeroBadge {
  label: string;
  variant: BadgeVariant;
}

interface EntityHeroProps {
  title: string;
  subtitle?: string;
  avatarUrl?: string | null;
  fallbackAvatar?: ReactNode;
  badges?: HeroBadge[];
}

export function EntityHero({
  title,
  subtitle,
  avatarUrl,
  fallbackAvatar,
  badges,
}: EntityHeroProps) {
  return (
    <section className="bg-press-yellow text-press-ink">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-8 gap-y-5 px-5 py-12">
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt=""
            width={128}
            height={128}
            className="size-24 rounded-full border-[3px] border-press-ink object-cover sm:size-32"
          />
        ) : (
          fallbackAvatar
        )}
        <div className="min-w-0 flex-1 basis-72">
          <h1 className="text-[clamp(44px,6.4vw,92px)] leading-[0.92]!">{title}</h1>
          {subtitle && <p className="mt-3 max-w-[60ch] text-xl leading-normal">{subtitle}</p>}
          {badges && badges.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {badges.map((b) => (
                <StatusBadge key={b.label} label={b.label} variant={b.variant} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
