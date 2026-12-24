import { prisma } from "@/lib/db";
import Image from "next/image";
import Link from "next/link";
import { TIERS } from "@/lib/subscription-tiers";
import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";

export const revalidate = 300;

export const metadata: Metadata = {
  alternates: { canonical: "/members" },
  robots: { index: false, follow: true },
  title: "Member Roll — CultCodex",
  description:
    "The official roll of initiated CultCodex premium members. These souls have opened the archive.",
};

const MEMBER_SELECT = {
  id: true,
  displayName: true,
  avatarUrl: true,
  memberTitle: true,
  codexSlug: true,
  codexPagePublic: true,
  subscriptionTier: true,
  isLifetimeMember: true,
  createdAt: true,
  role: true,
} as const;

async function getOracleMembers() {
  const now = new Date();
  return prisma.codexUser.findMany({
    where: {
      isPublicMember: true,
      OR: [
        { role: "admin" },
        { isLifetimeMember: true },
        { subscriptionTier: "system", subscriptionStatus: "active", currentPeriodEnd: { gte: now } },
      ],
    },
    select: MEMBER_SELECT,
    orderBy: { createdAt: "asc" },
  });
}

async function getPublicMembers() {
  const now = new Date();
  return prisma.codexUser.findMany({
    where: {
      isPublicMember: true,
      subscriptionTier: "access",
      subscriptionStatus: "active",
      currentPeriodEnd: { gte: now },
    },
    select: MEMBER_SELECT,
    orderBy: { createdAt: "asc" },
  });
}

async function getTotalPremiumCount() {
  const now = new Date();
  return prisma.codexUser.count({
    where: {
      OR: [
        { role: "admin" },
        { subscriptionStatus: "active", currentPeriodEnd: { gte: now } },
        { isLifetimeMember: true },
      ],
    },
  });
}

export default async function MembersPage() {
  const [oracleMembers, members, totalCount] = await Promise.all([
    getOracleMembers().catch(() => []),
    getPublicMembers().catch(() => []),
    getTotalPremiumCount().catch(() => 0),
  ]);

  const allPublic = [...oracleMembers, ...members];
  const privateCount = totalCount - allPublic.length;

  return (
    <>
      <PageHero
        tone="play"
        title="The member roll"
        subtitle={
          <>
            The ones who opened the archive and said yes.
            {/* Counts only appear once the roster reaches a meaningful size. */}
            {totalCount >= 20 && ` ${totalCount} so far${privateCount > 0 ? `, ${privateCount} of them anonymous` : ""}.`}{" "}
            <Link href="/leaderboard" className="font-semibold underline underline-offset-4">
              See the rank leaderboard
            </Link>
          </>
        }
      />

      {/* What initiation unlocks — merchandise the offerings right on the roll,
          pulled from the TIERS single source of truth so it never drifts. */}
      <section className="border-b-3 border-ink">
        <div className="mx-auto max-w-7xl px-5 py-10">
          <div className="mb-6">
            <h2 className="mt-2 font-display text-[34px] font-bold">
              Every name on this roll opened a door. Here&rsquo;s what&rsquo;s behind it.
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {TIERS.map((t) => (
              <div key={t.slug} className="flex flex-col rounded-[20px] bg-press-pale p-6 sm:p-8">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-gothic text-[34px] font-semibold leading-none">{t.name}</h3>
                  <p className="text-xl font-bold">
                    ${t.priceMonthly}
                    <span className="text-[17px] font-normal">/mo</span>
                  </p>
                </div>
                {t.badge && <p className="mt-2 text-[17px] font-semibold">{t.badge}</p>}
                <ul className="mt-5 flex-1 list-disc space-y-2 pl-5 text-lg">
                  {t.features.slice(0, 4).map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <Link href={`/premium#${t.slug}`} className="press-btn mt-6 self-start bg-press-ink text-white hover:bg-press-blue">
                  See {t.name}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-12">
        {/* Oracle Contributors — always shown if any exist */}
        {oracleMembers.length > 0 && (
          <section className="mb-12">
            <h2 className="mb-5 text-[40px]">Oracle members</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {oracleMembers.map((member, i) => (
                <MemberCard key={member.id} member={member} index={i} oracle />
              ))}
            </div>
          </section>
        )}

        {allPublic.length === 0 ? (
          /* Empty state */
          <div>
            <p className="text-2xl font-bold">
              The roll is empty — for now
            </p>
            <p className="mt-2 font-mono text-xs text-text-muted">
              Premium members can opt in from their{" "}
              <Link href="/settings/profile" className="text-accent-cyan underline underline-offset-4">
                profile settings
              </Link>
              .
            </p>
          </div>
        ) : members.length > 0 ? (
          <>
            {oracleMembers.length > 0 && (
              <h2 className="mb-5 text-[40px]">Initiate+ members</h2>
            )}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {members.map((member, i) => (
                <MemberCard key={member.id} member={member} index={i} />
              ))}
            </div>

            {/* Opt-in nudge */}
            <div className="rounded-[20px] bg-press-pale p-6 sm:p-8 mt-12">
              <p className="font-mono text-xs text-text-muted">
                Premium member?{" "}
                <Link
                  href="/settings/profile"
                  className="font-bold text-accent-gold-text underline underline-offset-4"
                >
                  Add yourself to the roll
                </Link>
              </p>
            </div>
          </>
        ) : null}

        {/* Not a member CTA */}
        <div className="border-t-2 border-ink pt-4 pb-5 mt-8">
          <p className="font-mono text-xs text-text-muted">
            Not yet initiated?{" "}
            <Link
              href="/premium"
              className="font-bold text-accent-gold-text underline underline-offset-4"
            >
              Join the archive for $10/month
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}

function MemberCard({
  member,
  index,
  oracle = false,
}: {
  member: {
    id: string;
    displayName: string;
    avatarUrl: string | null;
    memberTitle: string | null;
    codexSlug: string | null;
    codexPagePublic: boolean;
    subscriptionTier: string | null;
    isLifetimeMember: boolean;
    createdAt: Date;
    role: string;
  };
  index: number;
  oracle?: boolean;
}) {
  const isAdmin = member.role === "admin";
  const isSystem = member.subscriptionTier === "system" || isAdmin || member.isLifetimeMember;
  const hasPage = isSystem && member.codexSlug && member.codexPagePublic;
  const joinYear = new Date(member.createdAt).getFullYear();
  const joinMonth = new Date(member.createdAt).toLocaleDateString("en-US", { timeZone: "UTC",
    month: "short",
  });

  const cardClassName = "group block border-t-3 border-ink py-5";

  const inner = (
    <>
      <div className="flex items-center gap-3">
        {member.avatarUrl ? (
          <div className="relative size-14 shrink-0 overflow-hidden rounded-full">
            <Image
              src={member.avatarUrl}
              alt={member.displayName}
              fill
              className="object-cover"
              sizes="56px"
            />
          </div>
        ) : (
          <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-press-pale text-xl font-bold">
            {member.displayName.charAt(0).toUpperCase()}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="truncate text-xl font-semibold group-hover:text-evidence">
            {member.displayName}
          </p>
          {member.memberTitle ? (
            <p className="truncate text-[17px]">
              {member.memberTitle}
            </p>
          ) : isAdmin ? (
            <p className="font-mono text-[12px] text-accent-gold-text">Admin</p>
          ) : null}
          <p className="mt-0.5 font-mono text-[12px] text-text-muted">
            {!oracle && index < 10 && "Founder, "}
            {!oracle && index < 10 ? "member" : "Member"} since {joinMonth} {joinYear}
          </p>
          {hasPage && (
            <p className="mt-1 text-[17px] underline underline-offset-4">
              View page
            </p>
          )}
        </div>
      </div>
    </>
  );

  return hasPage ? (
    <Link href={`/members/${member.codexSlug}`} className={cardClassName}>
      {inner}
    </Link>
  ) : (
    <div className={cardClassName}>
      {inner}
    </div>
  );
}
