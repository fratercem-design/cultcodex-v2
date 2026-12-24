import { cn } from "@/lib/utils";

export type BadgeVariant = "green" | "purple" | "gold" | "cyan" | "crimson" | "muted";

interface StatusBadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, string> = {
  green: "bg-press-pale text-press-ink",
  purple: "bg-press-blue text-white",
  gold: "bg-press-yellow text-press-ink",
  cyan: "bg-press-pale text-press-ink",
  crimson: "bg-press-red text-white",
  muted: "bg-elevated text-ink",
};

export function StatusBadge({ label, variant = "muted" }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-[15px] font-semibold first-letter:uppercase",
        variantStyles[variant]
      )}
    >
      {label}
    </span>
  );
}
