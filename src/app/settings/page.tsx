export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getSubscriptionStatus } from "@/lib/subscription";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { SectionCard } from "@/components/ui/section-card";
import { ManageSubscription } from "@/components/subscription/manage-subscription";
import { DeleteAccount } from "@/components/settings/delete-account";
import { deleteOwnAccount } from "./actions";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Account Settings — CultCodex",
  description: "Manage your CultCodex profile, notification preferences and subscription.",
};

// Index for /settings. The site footer, /contact and /refund have always linked
// here — /refund specifically promises members they can cancel from "account
// settings" — but only the /settings/* children existed, so the bare path 404'd
// on every page of the site. This hub links the children and surfaces the
// existing Stripe portal control so that promise is actually honoured.

const LINKS = [
  {
    href: "/settings/profile",
    label: "Member Profile",
    description: "Display name, member title, bio, and your public codex page.",
  },
  {
    href: "/settings/notifications",
    label: "Notifications",
    description: "Email and push alerts for new episodes and live streams.",
  },
] as const;

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/signin");

  const subscription = await getSubscriptionStatus(user.id).catch(() => null);
  const account = await prisma.codexUser.findUnique({ where: { id: user.id }, select: { email: true } });
  const allowAdminPortalTest =
    process.env.FLY_APP_NAME?.endsWith("-staging") === true &&
    subscription?.isAdmin === true &&
    subscription.hasStripeCustomer;

  return (
    <div>
      <PageHero
        cards={SECTION_CARDS.sanctum}
        title="Account settings"
        subtitle="Profile, notifications and subscription"
      />
      <div className="mx-auto max-w-7xl px-5 py-8 space-y-6 *:max-w-2xl">
        <SectionCard title="Your Account">
          <ul className="space-y-2 py-2">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="rounded-[20px] bg-press-pale p-6 sm:p-8 block"
                >
                  <span className="font-mono text-xs font-bold text-accent-gold-text">
                    {link.label}
                  </span>
                  <p className="mt-1 font-mono text-[12px] text-text-muted">
                    {link.description}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Subscription">
          <div className="py-2">
            {subscription ? (
              <ManageSubscription
                status={subscription.isAdmin ? null : subscription.status}
                periodEnd={subscription.periodEnd?.toISOString() ?? null}
                isAdmin={subscription.isAdmin}
                allowAdminPortalTest={allowAdminPortalTest}
              />
            ) : (
              <p className="font-mono text-[12px] text-text-muted">
                Subscription details are unavailable right now. Please try again shortly.
              </p>
            )}
            {subscription && !subscription.isAdmin && subscription.status !== "active" && (
              <p className="mt-3 font-mono text-[12px] text-text-muted">
                No active subscription.{" "}
                <Link href="/premium" className="text-accent-gold-text underline underline-offset-4">
                  See membership tiers
                </Link>
                .
              </p>
            )}
          </div>
        </SectionCard>

        {account && !subscription?.isAdmin && (
          <SectionCard title="Delete Account">
            <div className="py-2">
              <DeleteAccount email={account.email} remove={deleteOwnAccount} />
            </div>
          </SectionCard>
        )}

        <p className="font-mono text-[12px] text-text-muted">
          Need help?{" "}
          <Link href="/contact" className="text-accent-gold-text underline underline-offset-4">
            Contact us
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
