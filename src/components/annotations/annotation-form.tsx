"use client";

import { useRef, useState } from "react";
import { submitAnnotation } from "@/app/annotations/actions";

interface Props {
  targetType: string;
  targetId: string;
  returnPath: string;
}

export function AnnotationForm({ targetType, targetId, returnPath }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="rounded-[20px] bg-press-pale p-6 sm:p-8">
        <p className="font-mono text-xs text-accent-cyan">
          Annotation submitted — it&apos;ll appear once approved.
        </p>
        <button
          onClick={() => setDone(false)}
          className="mt-1 font-mono text-[12px] text-text-muted hover:text-accent-cyan transition-colors"
        >
          Add another
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      action={async (fd) => {
        setSubmitting(true);
        try {
          await submitAnnotation(fd);
          formRef.current?.reset();
          setDone(true);
        } finally {
          setSubmitting(false);
        }
      }}
      className="space-y-2"
    >
      <input type="hidden" name="targetType" value={targetType} />
      <input type="hidden" name="targetId" value={targetId} />
      <input type="hidden" name="returnPath" value={returnPath} />
      <textarea
        name="body"
        required
        rows={3}
        minLength={10}
        maxLength={1500}
        placeholder="Add a connection, a correction, a piece of context the archive missed…"
        className="press-input w-full resize-none"
      />
      <div className="flex items-center justify-between">
        <p className="font-mono text-[12px] text-text-muted">Submitted annotations are reviewed before they appear.</p>
        <button
          type="submit"
          disabled={submitting}
          className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale disabled:opacity-50"
        >
          {submitting ? "Submitting…" : "Submit annotation ◈"}
        </button>
      </div>
    </form>
  );
}
