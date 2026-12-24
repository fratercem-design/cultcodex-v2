import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import {
  EDITIONS,
  HOUSES,
  HOUSE_ORDER,
  PRICING_APPROVED,
  itemsForHouse,
  productUrl,
  type MerchItem,
} from "@/lib/merch";

export const metadata: Metadata = buildMetadata({
  title: "Vestments of the Cult — CultCodex Shop",
  description:
    "Ten designs across three houses: the Moth at the Gate, the Oracle Mask, the Codex Seal and the rest. Plus the numbered editions that cannot be printed on demand.",
  path: "/shop",
});

function ProductCard({ item }: { item: MerchItem }) {
  return (
    <a
      href={productUrl(item)}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col"
    >
      <div className="flex min-h-[220px] items-center justify-center overflow-hidden rounded-[20px] bg-press-ink p-6">
        <Image
          src={item.art}
          alt={item.name}
          width={360}
          height={430}
          className="max-h-[240px] w-auto object-contain transition-transform duration-300"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 pt-4">
        <p className="text-[17px] text-ink-2">
          {item.product}
        </p>
        <h3 className="text-2xl font-bold group-hover:text-evidence">{item.name}</h3>
        <p className="flex-1 text-sm text-text-muted">{item.blurb}</p>
        <p className="font-mono text-[12px] uppercase text-text-muted">
          {item.colourways.join(" · ")}
        </p>
        <div className="mt-1 flex items-baseline justify-between border-t border-border pt-3">
          <span className="text-xl font-bold tabular-nums">${item.price}</span>
          <span className="text-[17px] underline underline-offset-4">
            View
          </span>
        </div>
      </div>
    </a>
  );
}

export default function ShopPage() {
  return (
    <>
      <PageHero cards={SECTION_CARDS.initiation} tone="play"
        title="Vestments of the cult"
        subtitle="Ten designs, three houses, and the editions that cannot be reprinted"
      />

      <div className="mx-auto max-w-7xl px-5 py-8 space-y-14">
        {!PRICING_APPROVED && (
          <div className="rounded-[20px] bg-press-pale p-6 sm:p-8 font-mono text-[12px] text-text-muted">
            <span className="text-accent-gold-text">Coming soon —</span> the designs below are
            final, but the store is not open yet. Prices are provisional and the product links
            go live when the shop opens.
          </div>
        )}

        <p className="max-w-3xl text-text-muted">
          Every mark here is drawn as vector, in the same palette as the rest of this archive.
          Printing and shipping run through Fourthwall; the numbered editions below are made by
          hand and are not print-on-demand.
        </p>

        {HOUSE_ORDER.map((house) => {
          const meta = HOUSES[house];
          const items = itemsForHouse(house);
          return (
            <section key={house} aria-labelledby={`house-${house}`}>
              <div className="mb-6 border-t-3 border-ink pt-5">
                <a
                  href={meta.href}
                  target={meta.href.startsWith("http") ? "_blank" : undefined}
                  rel={meta.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="press-link text-[17px]"
                >
                  {meta.handle}
                </a>
                <h2
                  id={`house-${house}`}
                  className="mt-2 font-serif text-[34px] font-black"
                >
                  {meta.title}
                </h2>
                <p className="mt-1 max-w-2xl text-sm text-text-muted">{meta.blurb}</p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <ProductCard key={item.slug} item={item} />
                ))}
              </div>
            </section>
          );
        })}

        <section aria-labelledby="editions" className="border-t border-border pt-5">
          <p className="font-mono text-[12px] uppercase text-accent-gold-text">
            Made by hand
          </p>
          <h2
            id="editions"
            className="mt-2 font-serif text-[34px] font-black"
          >
            The Numbered Editions
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-text-muted">
            Print on demand cannot make a thing scarce. These are made one at a time, in runs, and
            when a run is gone it is gone.
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {EDITIONS.map((ed) => (
              <article
                key={ed.name}
                className="border-t-2 border-ink pt-4 pb-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="font-serif text-xl font-bold">{ed.name}</h3>
                  <span className="font-mono text-[12px] uppercase text-accent-gold-text">
                    {ed.run}
                  </span>
                </div>
                <p className="mt-2 text-sm text-text-muted">{ed.blurb}</p>
              </article>
            ))}
          </div>
          <p className="mt-5 font-mono text-[12px] text-text-muted">
            Editions are enquiry-only —{" "}
            <Link href="/contact" className="text-accent-gold-text underline underline-offset-4">
              get in touch
            </Link>{" "}
            for availability.
          </p>
        </section>
      </div>
    </>
  );
}
