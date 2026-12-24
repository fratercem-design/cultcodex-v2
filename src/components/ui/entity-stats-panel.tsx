import { MetaRow } from "@/components/ui/meta-row";
import { SectionCard } from "@/components/ui/section-card";

interface StatItem {
  label: string;
  value: number;
  suffix?: string;
}

interface EntityStatsPanelProps {
  stats: StatItem[];
  title?: string;
}

export function EntityStatsPanel({
  stats,
  title = "At a Glance",
}: EntityStatsPanelProps) {
  const hasAnyData = stats.some((s) => s.value > 0);
  if (!hasAnyData) return null;

  return (
    <SectionCard title={title}>
      {stats
        .filter((stat) => stat.value > 0)
        .map((stat) => (
          <MetaRow key={stat.label} label={stat.label} value={`${stat.value}${stat.suffix ?? ""}`} />
        ))}
    </SectionCard>
  );
}
