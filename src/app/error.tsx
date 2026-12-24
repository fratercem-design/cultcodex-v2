"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import { cardArtUrl } from "@/lib/card-art";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // This boundary catches far more than global-error.tsx does, and until now it
  // reported nothing at all — errors here were invisible.
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-14">
      {/* Captain It's Fine */}
      <Image src={cardArtUrl("stream-itsfine")} alt="" width={256} height={256} sizes="192px" className="mb-8 h-48 w-48 rounded-[20px]" />
      <h1 className="heading-1">Something went wrong</h1>
      <p className="mt-6 max-w-[54ch] text-xl leading-normal">
        This page couldn&apos;t load. If the archive is briefly unavailable, trying again in a minute
        usually works.
      </p>
      {error.digest && (
        <p className="mt-3 text-[17px] text-ink-2">
          Error ID: {error.digest}
        </p>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          onClick={reset}
          className="press-btn bg-press-ink text-white hover:bg-press-blue"
        >
          Try again
        </button>
        <Link
          href="/"
          className="press-btn border-2 border-ink text-ink hover:bg-press-pale"
        >
          Go to the homepage
        </Link>
      </div>
    </div>
  );
}
