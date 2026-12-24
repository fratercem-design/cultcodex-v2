import Image from "next/image";
import Link from "next/link";
import { cardArtUrl } from "@/lib/card-art";

/** Three card paintings in the redesign's ink frame, linking to the collection. */
export function CardRow({ slugs, eager }: { slugs: readonly string[]; eager?: boolean }) {
  return (
    <Link href="/cards" aria-label="See the trading cards" className="cx-card-row">
      {slugs.map((slug) => (
        <Image key={slug} src={cardArtUrl(slug)} alt="" width={256} height={256} sizes="(max-width: 640px) 30vw, 160px" loading={eager ? "eager" : "lazy"} />
      ))}
    </Link>
  );
}
