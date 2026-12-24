"use client";

import { useRouter } from "next/navigation";
import { useRef, useCallback, useState, useEffect, useId } from "react";
import Link from "next/link";

interface Suggestion {
  label: string;
  href: string;
  type: string;
}

interface SearchInputProps {
  defaultValue?: string;
}

export function SearchInput({ defaultValue = "" }: SearchInputProps) {
  const router = useRouter();
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);

  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const value = inputRef.current?.value.trim();
      if (value) {
        setShowDropdown(false);
        router.push(`/search?q=${encodeURIComponent(value)}`);
      }
    },
    [router],
  );

  const handleInput = useCallback(() => {
    const value = inputRef.current?.value.trim();
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!value || value.length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(value)}`);
        const data: Suggestion[] = await res.json();
        setSuggestions(data);
        setShowDropdown(data.length > 0);
      } catch {
        setSuggestions([]);
        setShowDropdown(false);
      }
    }, 300);
  }, []);

  // Clean up debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const TYPE_LABELS: Record<string, string> = {
    episode: "Episode",
    person: "Person",
    lore: "Lore",
    topic: "Topic",
  };

  return (
    <div className="relative">
      <form onSubmit={handleSubmit}>
        <label htmlFor={id} className="mb-2.5 block text-[17px] font-bold">
          Search what anyone said
        </label>
        <div className="flex flex-wrap gap-2.5">
          <input
            id={id}
            ref={inputRef}
            type="search"
            name="q"
            defaultValue={defaultValue}
            placeholder="Search episodes, people, a phrase"
            autoComplete="off"
            onInput={handleInput}
            onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
            onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
            className="press-field flex-[999] basis-64"
          />
          <button
            type="submit"
            className="press-btn h-16 flex-auto bg-press-ink px-8 text-xl text-white hover:bg-press-blue"
          >
            Search
          </button>
        </div>
      </form>

      {/* Autocomplete dropdown */}
      {showDropdown && (
        <ul className="absolute z-50 mt-1 w-full overflow-hidden rounded-[10px] border-3 border-press-ink bg-white text-press-ink">
          {suggestions.map((s, i) => (
            <li key={i}>
              <Link
                href={s.href}
                className="flex min-h-12 items-center gap-3 px-5 py-2 text-lg hover:bg-press-pale"
                onClick={() => setShowDropdown(false)}
              >
                <span className="w-20 shrink-0 text-base text-ink-2">{TYPE_LABELS[s.type] ?? s.type}</span>
                <span className="truncate font-semibold">{s.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
