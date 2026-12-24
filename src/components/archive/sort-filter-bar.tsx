"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

export type SortOption = {
  label: string;
  value: string;
};

export type FilterOption = {
  label: string;
  value: string;
};

interface SortFilterBarProps {
  /** Base path for navigation, e.g. "/episodes" */
  basePath: string;
  /** Available sort options */
  sortOptions: SortOption[];
  /** Currently active sort value */
  currentSort: string;
  /** Optional filter group (e.g. status, type, canon) */
  filterLabel?: string;
  filterOptions?: FilterOption[];
  currentFilter?: string;
}

export function SortFilterBar({
  basePath,
  sortOptions,
  currentSort,
  filterLabel,
  filterOptions,
  currentFilter,
}: SortFilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateParams = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value && value !== "all") {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      // A different sort or filter is a different list: go back to its first page.
      params.delete("page");
      const qs = params.toString();
      router.push(qs ? `${basePath}?${qs}` : basePath);
    },
    [router, searchParams, basePath],
  );

  return (
    <div className="flex flex-wrap items-center gap-x-10 gap-y-1">
      <Choices
        label="Sort"
        options={sortOptions}
        current={currentSort}
        onPick={(value) => updateParams("sort", value)}
      />
      {filterLabel && filterOptions && (
        <Choices
          label={filterLabel}
          options={[{ label: "All", value: "all" }, ...filterOptions]}
          current={currentFilter || "all"}
          onPick={(value) => updateParams("filter", value)}
        />
      )}
    </div>
  );
}

function Choices({
  label,
  options,
  current,
  onPick,
}: {
  label: string;
  options: SortOption[];
  current: string;
  onPick: (value: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-x-5">
      <span className="text-[17px] text-ink-2">{label}</span>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onPick(opt.value)}
          aria-pressed={current === opt.value}
          className="min-h-11 text-lg font-semibold decoration-press-red decoration-3 underline-offset-8 hover:text-evidence aria-pressed:underline"
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
