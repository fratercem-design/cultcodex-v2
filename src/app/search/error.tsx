"use client";

// Segment error boundary for /search. The page renders with
// force-dynamic + a loading.tsx Suspense fallback: when the server errors
// mid-stream (e.g. a DB pool timeout under load), React keeps the skeleton
// fallback up forever and the visitor gets no message and no way to retry
// (observed 2026-12-27: zero-results queries hung on a pending boundary).
// This boundary replaces the skeleton with a branded message + retry.
// Server-side, instrumentation.ts `onRequestError` already reports to Sentry;
// this catches what the client sees after a failed retry.

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import { cardArtUrl } from "@/lib/card-art";

export default function SearchError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error, { tags: { page: "search" } });
  }, [error]);

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-14">
      {/* The Court: a reading that fell apart at the last card */}
      <Image
        src={cardArtUrl("stream-content")}
        alt=""
        width={256}
        height={256}
        sizes="192px"
        className="mb-8 h-48 w-48 rounded-[20px]"
      />
      <h1 className="heading-1">The search went quiet</h1>
      <p className="mt-6 max-w-[54ch] text-xl leading-normal">
        The archive took the question but didn&apos;t come back with an answer.
        It&apos;s usually a bad connection, not a lost page — trying again in a
        moment normally works.
      </p>
      {error.digest && (
        <p className="mt-3 text-[17px] text-ink-2">Error ID: {error.digest}</p>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        <button onClick={reset} className="press-btn bg-press-ink text-white hover:bg-press-blue">
          Try the search again
        </button>
        <Link href="/episodes" className="press-btn border-2 border-ink text-ink hover:bg-press-pale">
          Browse all episodes
        </Link>
        <Link href="/" className="press-btn border-2 border-ink text-ink hover:bg-press-pale">
          Go to the homepage
        </Link>
      </div>
    </div>
  );
}