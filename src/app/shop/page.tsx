import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CatCourt } from "@/components/graphics/cat-court";
import { GiftSignup } from "@/components/marketing/gift-signup";
import { WaitlistForm } from "@/components/marketing/waitlist-form";
import { PSYCHENOMICON_VOL1 } from "@/lib/book/products";
import { CREDIT_BUNDLES, formatBundlePrice } from "@/lib/credit-bundles";
import { KIT_PLANS, formatPlanPrice } from "@/lib/kit/sample-kit";
import {
  EDITIONS,
  HOUSES,
  HOUSE_ORDER,
  PRICING_APPROVED,
  itemsForHouse,
  productUrl,
  type MerchItem,
} from "@/lib/merch";
import { buildMetadata } from "@/lib/seo";
import { getTier } from "@/lib/subscription-tiers";

const initiate = getTier("access");

export const metadata: Metadata = buildMetadata({
  title: "Shop",
  description: `The Psychenomicon as an illustrated PDF for $${PSYCHENOMICON_VOL1.priceUsd}, card credits from ${formatBundlePrice(CREDIT_BUNDLES[0]!.priceCents)}, two free books, and a first look at the Cult of Psyche merch.`,
  path: "/shop",
});

const PANEL = "flex flex-col overflow-hidden rounded-[20px] border-4 border-press-ink";

function MerchCard({ item }: { item: MerchItem }) {
  const body = (
    <>
      <span className="flex h-72 items-center justify-center rounded-[20px] bg-press-ink p-6">
        <Image src={item.art} alt="" width={360} height={430} className="max-h-full w-auto object-contain" />
      </span>
      <span className="mt-4 block font-gothic text-[30px] font-semibold leading-none group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
        {item.name}
      </span>
      <span className="mt-2 block text-[17px] font-semibold">
        {item.product}
        {PRICING_APPROVED && `, $${item.price}`}
      </span>
      <span className="mt-1 block text-[17px] leading-snug text-ink-2">{item.blurb}</span>
    </>
  );
  // The store has no product pages until it opens, so nothing links there yet.
  return PRICING_APPROVED ? (
    <a href={productUrl(item)} className="group block">
      {body}
    </a>
  ) : (
    <div>{body}</div>
  );
}

export default function ShopPage() {
  return (
    <>
      {/* ── The book ───────────────────────────────────────────────── */}
      <section className="bg-press-yellow text-press-ink">
        <div className="mx-auto grid max-w-7xl items-center gap-x-16 gap-y-10 px-5 py-14 md:grid-cols-[1.4fr_1fr] lg:py-20">
          <div>
            <h1 className="heading-1 text-balance">Take some of it home.</h1>
            <p className="mt-6 max-w-[46ch] text-xl leading-normal">
              Start with <strong>{PSYCHENOMICON_VOL1.title}</strong>: the show&rsquo;s early episodes retold as
              illustrated myth. It&rsquo;s a PDF, yours to keep.
            </p>
            <p className="mt-8 flex flex-wrap gap-3.5">
              <Link href="/psychenomicon/book" className="press-btn bg-press-ink text-white hover:bg-press-blue">
                Get the book, ${PSYCHENOMICON_VOL1.priceUsd}
              </Link>
              <Link href="#free-heading" className="press-btn border-3 border-press-ink hover:bg-white">
                See what&rsquo;s free
              </Link>
            </p>
          </div>
          <Image
            src="/images/press/g-book.svg"
            alt="A blue book with a moth on the cover"
            width={400}
            height={440}
            priority
            className="mx-auto h-auto w-full max-w-[420px] rounded-[20px] border-4 border-press-ink"
          />
        </div>
      </section>

      {/* ── Credits and membership ─────────────────────────────────── */}
      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-22 lg:grid-cols-[1.6fr_1fr]">
        <section aria-labelledby="credits-heading" className={`${PANEL} on-dark bg-press-ink text-white`}>
          <Image
            src="/images/press/pack.svg"
            alt="A pack of cards bursting open"
            width={760}
            height={600}
            className="h-64 w-full object-cover sm:h-80"
          />
          <div className="flex flex-1 flex-col p-7">
            <h2 id="credits-heading" className="font-gothic text-[44px] font-semibold leading-none">
              Card credits
            </h2>
            <p className="mt-3 text-lg leading-normal">
              Credits open packs of trading cards. You can also claim 25 free every day.
            </p>
            <ul className="my-6">
              {CREDIT_BUNDLES.map((b) => (
                <li key={b.slug} className="flex flex-wrap items-baseline justify-between gap-x-6 border-t border-white/40 py-3 text-lg">
                  <span>
                    <strong>{b.credits.toLocaleString("en-US")} credits.</strong> {b.blurb}
                  </span>
                  <span className="font-bold tabular-nums">{formatBundlePrice(b.priceCents)}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/cards/packs#credit-bundles-heading"
              className="press-btn mt-auto self-start bg-press-yellow text-press-ink hover:bg-white"
            >
              Get credits
            </Link>
            <p className="mt-4 text-[17px]">Credits have no cash value and can&rsquo;t be refunded.</p>
          </div>
        </section>

        <section aria-labelledby="year-heading" className={`${PANEL} bg-press-pale text-press-ink`}>
          <Image
            src="/images/press/tier2.svg"
            alt="A chrysalis with one open eye"
            width={480}
            height={360}
            className="h-64 w-full border-b-4 border-press-ink object-cover sm:h-80"
          />
          <div className="flex flex-1 flex-col p-7">
            <h2 id="year-heading" className="font-gothic text-[44px] font-semibold leading-none">
              A year of {initiate.name}
            </h2>
            <p className="mt-4 text-[40px] font-bold leading-none">${initiate.priceAnnual}</p>
            <p className="mb-7 mt-4 text-lg leading-normal">
              More Oracle questions, the full Psychenomicon online and double daily credits. Or pay $
              {initiate.priceMonthly} a month.
            </p>
            <Link href="/premium#initiate" className="press-btn mt-auto self-start bg-press-ink text-white hover:bg-press-blue">
              See membership
            </Link>
          </div>
        </section>
      </div>

      {/* ── Free ───────────────────────────────────────────────────── */}
      <section aria-labelledby="free-heading" className="on-dark bg-press-blue text-white">
        <div className="mx-auto max-w-7xl px-5 py-22">
          <h2 id="free-heading" className="heading-2 scroll-mt-6">
            Two books for nothing
          </h2>
          <div className="mt-9 grid items-stretch gap-6 lg:grid-cols-2">
            <section
              aria-labelledby="workbook-heading"
              className="flex flex-wrap gap-7 rounded-[20px] border-3 border-press-ink bg-white p-7 text-press-ink"
            >
              <Image
                src="/initiation/cover.jpg"
                alt="Cover of the 30-Day Initiation workbook"
                width={816}
                height={1056}
                sizes="200px"
                className="h-auto w-44 self-start rounded border border-press-ink"
              />
              <div className="flex flex-1 basis-56 flex-col items-start">
                <h3 id="workbook-heading" className="font-gothic text-[40px] font-semibold leading-none">
                  The 30-Day Initiation
                </h3>
                <p className="mb-6 mt-4 text-lg leading-normal">
                  A 44-page workbook to print or fill in. One ten-minute exercise a day.
                </p>
                <Link href="/initiation" className="press-btn mt-auto bg-press-ink text-white hover:bg-press-blue">
                  Get the workbook
                </Link>
              </div>
            </section>
            <GiftSignup source="gift:gospel" />
          </div>
        </div>
      </section>

      {/* ── Merch ──────────────────────────────────────────────────── */}
      <section aria-labelledby="merch-heading" className="mx-auto max-w-7xl px-5 py-22">
        <h2 id="merch-heading" className="heading-2">
          Vestments of the cult
        </h2>
        <p className="mt-4 max-w-[56ch] text-xl leading-normal">
          Ten designs in three houses.
          {!PRICING_APPROVED && " The merch store isn’t open yet, so this is a first look."}
        </p>
        {!PRICING_APPROVED && (
          <div className="mt-8 rounded-[20px] bg-press-yellow p-7 text-press-ink sm:p-10">
            <h3 className="mb-6 font-gothic text-[44px] font-semibold leading-none">Hear when it opens</h3>
            <WaitlistForm source="shop-waitlist" action="Notify me" />
          </div>
        )}
        {HOUSE_ORDER.map((house) => (
          <section key={house} aria-labelledby={`house-${house}`} className="mt-14 border-t-3 border-ink pt-5">
            <h3 id={`house-${house}`} className="font-gothic text-[44px] font-semibold leading-none">
              {HOUSES[house].title}
            </h3>
            <ul className="mt-7 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {itemsForHouse(house).map((item) => (
                <li key={item.slug}>
                  <MerchCard item={item} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>

      {/* ── Handmade ───────────────────────────────────────────────── */}
      <section aria-labelledby="editions-heading" className="bg-press-pale text-press-ink">
        <div className="mx-auto max-w-7xl px-5 py-22">
          <h2 id="editions-heading" className="heading-2">
            Made by hand, in small numbers
          </h2>
          <p className="mt-4 max-w-[56ch] text-xl leading-normal">
            These aren&rsquo;t in a cart.{" "}
            <Link href="/contact" className="press-link font-bold">
              Write to us
            </Link>{" "}
            to ask what&rsquo;s available.
          </p>
          <ul className="mt-9 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {EDITIONS.map((ed) => (
              <li key={ed.name}>
                <Image
                  src={ed.art}
                  alt=""
                  width={400}
                  height={440}
                  className="h-auto w-full rounded-[20px] border-4 border-press-ink"
                />
                <h3 className="mt-4 font-gothic text-[30px] font-semibold leading-none">{ed.name}</h3>
                <p className="mt-2 text-[17px] font-semibold">{ed.run}</p>
                <p className="mt-1 text-[17px] leading-snug">{ed.blurb}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Other ways to back the show ────────────────────────────── */}
      <section aria-labelledby="support-heading" className="mx-auto max-w-7xl px-5 py-22">
        <h2 id="support-heading" className="heading-2">
          Back the show
        </h2>
        <ul className="mt-9 grid gap-x-10 gap-y-9 md:grid-cols-2">
          <li className="border-t-3 border-ink pt-5">
            <h3 className="font-gothic text-[36px] font-semibold leading-none">Clap tokens, $20</h3>
            <p className="mt-3 max-w-[48ch] text-lg leading-normal">
              A 24-hour spotlight for your nickname, and a permanent place on the clap board.
            </p>
            <Link href="/claps" className="press-link mt-3 inline-flex min-h-11 items-center text-lg font-bold">
              Send a clap
            </Link>
          </li>
          <li className="border-t-3 border-ink pt-5">
            <h3 className="font-gothic text-[36px] font-semibold leading-none">
              Do you stream too? Kits from {formatPlanPrice(KIT_PLANS[0]!)}
            </h3>
            <p className="mt-3 max-w-[48ch] text-lg leading-normal">
              For tarot and astrology streams: send your replay, and get chapters, ten clip moments and show notes within 48 hours.
            </p>
            <Link href="/kit" className="press-link mt-3 inline-flex min-h-11 items-center text-lg font-bold">
              See what&rsquo;s in a kit
            </Link>
          </li>
        </ul>
      </section>

      <CatCourt />
    </>
  );
}