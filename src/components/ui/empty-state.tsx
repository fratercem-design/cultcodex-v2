import Image from "next/image";
import { cardArtUrl } from "@/lib/card-art";

interface EmptyStateProps {
  message: string;
  suggestion?: string;
}

export function EmptyState({ message, suggestion }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {/* 300 Glow: one small light in an empty hall */}
      <Image src={cardArtUrl("stream-link300")} alt="" width={256} height={256} sizes="128px" className="mb-4 h-32 w-32 rounded-lg opacity-80" />
      <p className="font-mono text-sm text-text-muted">{message}</p>
      {suggestion && (
        <p className="mt-2 font-mono text-xs text-text-muted">{suggestion}</p>
      )}
    </div>
  );
}
