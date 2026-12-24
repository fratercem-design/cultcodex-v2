interface EmptyStateProps {
  message: string;
  suggestion?: string;
}

export function EmptyState({ message, suggestion }: EmptyStateProps) {
  return (
    <div className="my-8 border-t-3 border-ink pt-5">
      <p className="text-xl font-bold">{message}</p>
      {suggestion && <p className="mt-2 text-lg text-ink-2">{suggestion}</p>}
    </div>
  );
}
