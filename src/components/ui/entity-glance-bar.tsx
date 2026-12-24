import Link from "next/link";

interface GlanceItem {
  label: string;
  href?: string;
}

interface EntityGlanceBarProps {
  items: GlanceItem[];
}

export function EntityGlanceBar({ items }: EntityGlanceBarProps) {
  if (items.length === 0) return null;

  return (
    <ul className="mx-auto flex max-w-7xl flex-wrap gap-x-7 gap-y-1 px-5 pt-6 text-lg">
      {items.map((item) => (
        <li key={item.label}>
          {item.href ? (
            <Link href={item.href} className="press-link font-semibold">
              {item.label}
            </Link>
          ) : (
            item.label
          )}
        </li>
      ))}
    </ul>
  );
}
