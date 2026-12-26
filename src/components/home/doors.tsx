import Image from "next/image";
import Link from "next/link";
import { DOORWAYS } from "@/lib/doorways";

/** The six doorways as illustrated tarot cards: the first choice a newcomer makes. */
export function Doors() {
  return (
    <section aria-labelledby="doors-heading" className="mx-auto max-w-7xl px-5 py-22">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <h2 id="doors-heading" className="heading-2">
          Which door is calling you?
        </h2>
        <Link href="/start-here" className="press-link inline-flex min-h-11 items-center text-lg font-bold">
          About each one
        </Link>
      </div>
      <ul className="mt-9 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-6">
        {DOORWAYS.map((d) => (
          <li key={d.href}>
            <Link href={d.href} className="group block">
              <Image
                src={d.art}
                alt={d.artAlt}
                width={400}
                height={660}
                className="h-auto w-full transition-transform duration-200 group-hover:-translate-y-2 motion-reduce:transform-none"
              />
              <span className="mt-4 block text-balance font-gothic text-[28px] font-semibold leading-none group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
                {d.question}
              </span>
              <span className="mt-2 block text-[17px] leading-snug text-ink-2">{d.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
