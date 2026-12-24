import { PageHero } from "@/components/ui/page-hero";
import { SECTION_CARDS } from "@/lib/card-art";
import { SectionCard } from "@/components/ui/section-card";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/privacy" },
  title: "Privacy Policy — CultCodex",
  description: "How CultCodex collects, uses, and protects your personal information.",
};

export const revalidate = false;

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        cards={SECTION_CARDS.colophon}
        title="Privacy policy"
        subtitle="How we handle your data"
      />
      <div className="mx-auto max-w-7xl px-5 py-8 space-y-8">

        <div className="rounded-[20px] bg-press-pale p-6 sm:p-8 font-mono text-[12px] text-text-muted">
          Last updated: September 2026. This policy applies to cultcodex.me.
        </div>

        <SectionCard title="Who We Are">
          <div className="space-y-3 text-sm text-text-primary leading-relaxed">
            <p>
              CultCodex is an independent fan archive of the Cult of Psyche livestream community.
              We operate the website at <span className="font-mono text-accent-gold-text">cultcodex.me</span>.
            </p>
          </div>
        </SectionCard>

        <SectionCard title="Information We Collect">
          <div className="space-y-4 text-sm text-text-primary leading-relaxed">
            <div>
              <h3 className="font-mono text-xl mb-2 text-ink">Account Information</h3>
              <p className="text-text-muted">
                When you sign in via Google OAuth, we receive your Google account name, email address,
                and profile photo. We store your email address and display name to identify your account.
                We do not store your Google password.
              </p>
            </div>
            <div>
              <h3 className="font-mono text-xl mb-2 text-ink">Payment Information</h3>
              <p className="text-text-muted">
                Subscription payments are processed by Stripe. We never see or store your card number,
                CVV, or full payment details. Stripe returns a customer ID and subscription status,
                which we store to gate subscriber features. Stripe&apos;s privacy policy governs payment data.
              </p>
            </div>
            <div>
              <h3 className="font-mono text-xl mb-2 text-ink">Usage Data</h3>
              <p className="text-text-muted">
                If you accept analytics in the consent banner, we load Google Analytics to measure
                page views and site usage. We do not intentionally send your account name or email
                address to Google, but Google may process technical data such as your IP address,
                browser, device, and pages visited. If you decline, Google Analytics is not loaded.
                You can also opt out via the{" "}
                <a href="https://tools.google.com/dlpage/gaoptout" className="text-accent-gold-text underline underline-offset-4" target="_blank" rel="noopener noreferrer">
                  Google Analytics opt-out add-on
                </a>.
              </p>
            </div>
            <div>
              <h3 className="font-mono text-xl mb-2 text-ink">User-Generated Content</h3>
              <p className="text-text-muted">
                Content you submit through the corrections form, comments, or Oracle queries is stored
                to fulfil the service. Corrections and comments may be reviewed by archive maintainers.
              </p>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="How We Use Your Information">
          <div className="space-y-2 text-sm text-text-muted leading-relaxed">
            <ul className="space-y-2 list-disc list-inside">
              <li>To authenticate your account and remember your session</li>
              <li>To verify your subscription tier and gate subscriber-only features</li>
              <li>To send transactional emails (e.g. subscription receipts via Stripe)</li>
              <li>To process correction requests and improvement feedback</li>
              <li>To measure aggregate site usage (Google Analytics, only after you accept analytics cookies)</li>
            </ul>
            <p className="mt-3">
              We do not sell your personal data. We do not use your data for advertising profiling.
            </p>
          </div>
        </SectionCard>

        <SectionCard title="Data Retention">
          <div className="space-y-3 text-sm text-text-muted leading-relaxed">
            <p>
              Account data is retained as long as your account exists. You can delete your account
              and associated personal data yourself at any time from Account Settings
              (Settings → Delete Account), or by emailing us at the address below.
              Stripe subscription records are governed by Stripe&apos;s retention policies.
            </p>
          </div>
        </SectionCard>

        <SectionCard title="Cookies and Local Storage">
          <div className="space-y-3 text-sm text-text-muted leading-relaxed">
            <p>
              We use a session cookie to maintain your login state (via NextAuth.js). This cookie is
              strictly necessary for the site to function and does not track you across other websites.
              Google Analytics cookies are set only after you accept them in the cookie banner.
            </p>
          </div>
        </SectionCard>

        <SectionCard title="Third-Party Services">
          <div className="space-y-2 text-sm text-text-muted leading-relaxed">
            <ul className="space-y-2 list-disc list-inside">
              <li><span className="text-text-primary font-medium">Google OAuth</span> — sign-in authentication</li>
              <li><span className="text-text-primary font-medium">Stripe</span> — payment processing</li>
              <li><span className="text-text-primary font-medium">Google Analytics</span> — consent-based site usage measurement</li>
              <li><span className="text-text-primary font-medium">Sentry</span> — error monitoring. When something breaks, it receives the error message, the page URL, and browser and device details. Browser reports are relayed through our own domain, and we configure it not to collect personal data such as your IP address or email, or to record sessions.</li>
              <li><span className="text-text-primary font-medium">Fly.io</span> — application hosting</li>
              <li><span className="text-text-primary font-medium">Cloudflare</span> — DNS, CDN and TLS</li>
              <li><span className="text-text-primary font-medium">Xata</span> — database hosting (PostgreSQL)</li>
              <li><span className="text-text-primary font-medium">Resend</span> — transactional and newsletter email</li>
              <li><span className="text-text-primary font-medium">Anthropic Claude</span> — AI enrichment of archive data (content only, not user data)</li>
              <li><span className="text-text-primary font-medium">ElevenLabs</span> — voice synthesis for Oracle audio (query text only, not user data)</li>
              <li><span className="text-text-primary font-medium">YouTube (Google)</span> — video playback. Embedded players load only after you press play, and use YouTube&apos;s privacy-enhanced <span className="font-mono">youtube-nocookie.com</span> mode.</li>
            </ul>
          </div>
        </SectionCard>

        <SectionCard title="Your Rights">
          <div className="space-y-3 text-sm text-text-muted leading-relaxed">
            <p>
              Depending on your jurisdiction, you may have the right to access, correct, or delete
              personal data we hold about you. To exercise these rights, contact us using the
              corrections page or the email address below.
            </p>
            <p>
              GDPR (EU/UK residents): You have the right to access, rectify, erase, restrict processing,
              data portability, and to object. You may also lodge a complaint with your local supervisory authority.
            </p>
            <p>
              CCPA (California residents): You have the right to know what personal information is collected,
              to opt out of sale (we do not sell data), and to request deletion.
            </p>
          </div>
        </SectionCard>

        <SectionCard title="Contact">
          <div className="space-y-3 text-sm text-text-muted leading-relaxed">
            <p>
              For privacy-related requests or questions, use our{" "}
              <Link href="/corrections" className="text-accent-gold-text underline underline-offset-4">
                corrections page
              </Link>{" "}
              or email{" "}
              <a href="mailto:psychetarotchannel@gmail.com" className="font-mono text-accent-gold-text underline underline-offset-4">
                psychetarotchannel@gmail.com
              </a>.
            </p>
          </div>
        </SectionCard>

        <div className="flex items-center justify-center gap-4 text-xs">
          <Link href="/content-policy" className="font-mono text-accent-gold-text underline underline-offset-4">
            Content Policy
          </Link>
          <span className="text-text-muted">|</span>
          <Link href="/about/methodology" className="font-mono text-accent-gold-text underline underline-offset-4">
            Methodology
          </Link>
          <span className="text-text-muted">|</span>
          <Link href="/corrections" className="font-mono text-accent-gold-text underline underline-offset-4">
            Corrections
          </Link>
        </div>
      </div>
    </>
  );
}
