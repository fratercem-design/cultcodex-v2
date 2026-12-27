import Image from "next/image";
import Link from "next/link";
import { JoinFreeLink } from "@/components/auth/join-free-link";
import { OBSERVER, RUNGS, type Rung } from "@/lib/membership-ladder";
import { JOIN_FREE_HREF } from "@/lib/nav";
import { getTier } from "@/lib/subscription-tiers";

const initiate = getTier("access");
const oracle = getTier("system");

interface Step extends Rung {
  name: string;
  price: string;
  per: string;
  href: string;
  action: string;
  button: string;
}

const STEPS: readonly Step[] = [
  {
    ...OBSERVER,
    name: "Observer",
    price: "Free",
    per: "always",
    href: JOIN_FREE_HREF,
    action: "Join free",
    button: "border-3 border-press-ink hover:bg-press-pale",
  },
  {
    ...RUNGS.access,
    name: initiate.name,
    price: `$${initiate.priceMonthly}`,
    per: "a month",
    href: "/premium#initiate",
    action: `See ${initiate.name}`,
    button: "bg-press-ink text-white hover:bg-press-blue",
  },
  {
    ...RUNGS.system,
    name: oracle.name,
    price: `$${oracle.priceMonthly}`,
    per: "a month",
    href: "/premium#oracle",
    action: `See ${oracle.name}`,
    button: "bg-press-ink text-white hover:bg-press-blue",
  },
];

/** Free, Initiate+ and Oracle side by side on the home page. */
export function MembershipLadder() {
  return (
    <section aria-labelledby="membership-heading" className="bg-press-pale text-press-ink">
      <div className="mx-auto max-w-7xl px-5 py-22">
        <h2 id="membership-heading" className="heading-2">
          Come as you are. Wake up as you like.
        </h2>
        <p className="mt-4 text-xl leading-normal">
          Every transcript stays free. Membership opens the tools that read them for you.
        </p>
        <ul className="mt-10 grid gap-6 lg:grid-cols-3">
          {STEPS.map((s) => (
            <li
              key={s.name}
              className="flex flex-col overflow-hidden rounded-[20px] border-4 border-press-ink bg-white"
            >
              <Image
                src={s.art}
                alt={s.artAlt}
                width={480}
                height={360}
                className="h-auto w-full border-b-4 border-press-ink"
              />
              <div className="flex flex-1 flex-col p-7">
                <h3 className="font-gothic text-[44px] font-semibold leading-none">{s.name}</h3>
                <p className="mt-3 flex items-baseline gap-2">
                  <span className="text-[40px] font-bold leading-none">{s.price}</span>
                  <span className="text-lg">{s.per}</span>
                </p>
                <ul className="mb-7 mt-5 list-disc space-y-2 pl-5 text-lg leading-snug">
                  {s.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                {s.href === JOIN_FREE_HREF ? (
                  <JoinFreeLink label={s.action} className={`press-btn mt-auto w-full ${s.button}`} />
                ) : (
                  <Link href={s.href} className={`press-btn mt-auto w-full ${s.button}`}>
                    {s.action}
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
