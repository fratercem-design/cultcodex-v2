import type { Metadata } from "next";
import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { GoogleSignInButton } from "@/components/auth/google-signin-button";
import { safeRedirectPath } from "@/lib/safe-redirect";

export const dynamic = "force-dynamic";

// Account utility route: route-specific title, and kept out of the index —
// it has no archive content and its callbackUrl variants would multiply into
// near-duplicate URLs (2026-08 audit).
export const metadata: Metadata = {
  title: "Sign In — CultCodex",
  description: "Sign in to your CultCodex account.",
  robots: { index: false, follow: false },
};

interface PageProps {
  searchParams: Promise<{ callbackUrl?: string }>;
}

export default async function SignInPage({ searchParams }: PageProps) {
  const { callbackUrl } = await searchParams;
  const redirectTo = safeRedirectPath(callbackUrl);

  return (
    <>
      <PageHero
        cards={SECTION_CARDS.threshold}
        title="Sign in"
        subtitle="Join the Codex"
      />
      <div className="mx-auto max-w-7xl px-5 py-12 *:max-w-2xl">
        <div className="border-t-2 border-ink pt-4 pb-5 space-y-6">
          <div>
            <h2 className="font-display text-[34px] text-ink">
              Welcome to CultCodex
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              Sign in to react, comment, and join the conversation.
            </p>
          </div>

          <GoogleSignInButton callbackUrl={redirectTo} />

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-surface px-2 font-mono text-text-muted">or</span>
            </div>
          </div>

          <p className="text-xs text-text-muted">
            Email sign-in coming soon.
          </p>
        </div>
      </div>
    </>
  );
}
