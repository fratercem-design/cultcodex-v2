import Link from "next/link";
import type { EntityType } from "@/types";

interface EntityChip {
  label: string;
  slug: string;
  type: EntityType;
}

interface EntityChipListProps {
  title: string;
  entities: EntityChip[];
}

const typeToPath: Record<EntityType, string> = {
  episode: "/episodes",
  person: "/people",
  lore: "/lore",
  topic: "/topics",
  series: "/series",
  quote: "/quotes",
};

export function EntityChipList({ title, entities }: EntityChipListProps) {
  if (entities.length === 0) return null;

  return (
    <div>
      {title && <h4 className="mb-3 text-lg font-bold">{title}</h4>}
      <div className="flex flex-wrap gap-2">
        {entities.map((entity) => (
          <Link
            key={`${entity.type}-${entity.slug}`}
            href={`${typeToPath[entity.type]}/${entity.slug}`}
            className="inline-flex min-h-9 items-center rounded-md bg-elevated px-3 text-[17px] font-semibold hover:bg-press-pale"
          >
            {entity.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
