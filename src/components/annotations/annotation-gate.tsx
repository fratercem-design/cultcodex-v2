"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAnnotationAccess } from "@/app/annotations/actions";
import { AnnotationForm } from "./annotation-form";

interface Props {
  targetType: string;
  targetId: string;
  returnPath: string;
}

/**
 * The per-viewer half of AnnotationSection: the submit form for Initiate+
 * members, a sign-in / upgrade prompt for everyone else. Resolved in the
 * browser so the surrounding page carries no cookies and can be cached.
 */
export function AnnotationGate({ targetType, targetId, returnPath }: Props) {
  const [access, setAccess] = useState<{ signedIn: boolean; canAnnotate: boolean } | null>(null);

  useEffect(() => {
    getAnnotationAccess()
      .then(setAccess)
      .catch(() => setAccess({ signedIn: false, canAnnotate: false }));
  }, []);

  if (!access) return null;

  if (access.canAnnotate) {
    return (
      <div className="rounded-[20px] bg-press-pale p-6 sm:p-8">
        <AnnotationForm targetType={targetType} targetId={targetId} returnPath={returnPath} />
      </div>
    );
  }

  return (
    <div className="border-t-2 border-ink pt-4 pb-5 flex items-center justify-between gap-3 flex-wrap">
      <p className="font-mono text-[12px] text-text-muted">
        {access.signedIn ? "Annotating is an Initiate+ feature." : "Sign in as Initiate+ to annotate."}
      </p>
      <Link
        href={access.signedIn ? "/premium" : "/auth/signin"}
        className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale"
      >
        {access.signedIn ? "Become Initiate+ →" : "Sign in →"}
      </Link>
    </div>
  );
}
