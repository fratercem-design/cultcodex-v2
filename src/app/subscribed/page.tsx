import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Email updates — CultCodex",
  robots: { index: false, follow: false },
};

const MESSAGES: Record<string, { title: string; body: string }> = {
  confirmed: {
    title: "You're confirmed",
    body: "You'll get an email when Cult of Psyche goes live. Every email has an unsubscribe link.",
  },
  unsubscribed: {
    title: "You're unsubscribed",
    body: "Your address is off the list and you won't get any more of these emails.",
  },
  invalid: {
    title: "That link didn't work",
    body: "It may be incomplete or already used. Sign up again from the live page to get a fresh link.",
  },
};

export default async function SubscribedPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const msg = MESSAGES[status ?? ""] ?? MESSAGES.invalid;

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-center justify-center px-5 *:max-w-2xl">
      <h1 className="font-display font-bold text-[clamp(44px,6.4vw,92px)] text-ink">{msg.title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-text-muted">{msg.body}</p>
      <Link href="/" className="mt-6 font-mono text-xs text-accent-gold-text underline underline-offset-4">
        Back to the archive
      </Link>
    </div>
  );
}
