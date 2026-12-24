import Image from "next/image";
import { cardArtUrl } from "@/lib/card-art";

interface EmptyStateProps {
  message: string;
  suggestion?: string;
}

export function EmptyState({ message, suggestion }: EmptyStateProps) {
  return (
    <div className="my-8 flex flex-wrap items-center gap-6 border-t-3 border-ink pt-5">
      {/* 300 Glow: one small light in an empty hall */}
      <Image src={cardArtUrl("stream-link300")} alt="" width={256} height={256} sizes="112px" className="h-28 w-28 rounded-[20px]" />
      <div className="min-w-0 flex-1 basis-56">
        <p className="text-xl font-bold">{message}</p>
        {suggestion && <p className="mt-2 text-lg text-ink-2">{suggestion}</p>}
      </div>
    </div>
  );
}
