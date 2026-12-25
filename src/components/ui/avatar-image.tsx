"use client";

import { useState } from "react";
import Image from "next/image";

/**
 * Round person picture that falls back to the first initial when there is no
 * URL or the picture no longer loads (YouTube avatar links expire).
 */
export function AvatarImage({ src, name }: { src: string | null; name: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-elevated font-mono text-sm text-text-muted">
        {name.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-border">
      <Image
        // The picture can fail before hydration attaches onError, so check once on mount too.
        ref={(img) => {
          if (img?.complete && img.naturalWidth === 0) setFailedSrc(src);
        }}
        src={src}
        alt={name}
        fill
        className="object-cover"
        sizes="40px"
        onError={() => setFailedSrc(src)}
      />
    </div>
  );
}
