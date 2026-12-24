interface MetaRowProps {
  label: string;
  value: React.ReactNode;
}

export function MetaRow({ label, value }: MetaRowProps) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line-strong py-2.5 text-[17px] last:border-0">
      <span className="shrink-0 text-ink-2">{label}</span>
      <span className="text-right font-semibold">{value}</span>
    </div>
  );
}
