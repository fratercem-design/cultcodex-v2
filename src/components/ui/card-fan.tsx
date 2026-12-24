import Image from "next/image";
import Link from "next/link";
import { cardArtUrl } from "@/lib/card-art";
import { cn } from "@/lib/utils";

const TILT = ["-rotate-6 translate-y-1", "z-10", "rotate-6 translate-y-1"];

/** Three card paintings held like a hand of cards, linking to the collection. */
export function CardFan({ slugs, className, eager }: { slugs: readonly string[]; className?: string; eager?: boolean }) {
  return (
    <Link href="/cards" aria-label="See the trading cards" className={cn("group flex", className)}>
      {slugs.map((slug, i) => (
        <Image
          key={slug}
          src={cardArtUrl(slug)}
          alt=""
          width={256}
          height={256}
          sizes="128px"
          loading={eager ? "eager" : "lazy"}
          className={cn(
            "relative h-14 w-14 rounded-md border border-white/25 object-cover shadow-lg shadow-black/60 transition-transform motion-safe:group-hover:-translate-y-1 sm:h-24 sm:w-24 lg:h-32 lg:w-32",
            i > 0 && "-ml-4 sm:-ml-5",
            TILT[i],
          )}
        />
      ))}
    </Link>
  );
}
