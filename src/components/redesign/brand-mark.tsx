/** The butterfly-and-key mark from the redesign's Header. Decorative. */
export function BrandMark({ size = 42 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={(size * 34) / 42} viewBox="0 0 42 34">
      <path d="M20 15C17 3 7 0 1 3c0 9 6 15 19 14zM22 15C25 3 35 0 41 3c0 9-6 15-19 14z" fill="#d62f1f" />
      <path d="M20 19C10 19 6 24 8 30c5 4 11 0 12-9zM22 19c10 0 14 5 12 11-5 4-11 0-12-9z" fill="#2545c4" />
      <circle cx="10" cy="8.5" r="2.6" fill="#f4f5f7" />
      <circle cx="32" cy="8.5" r="2.6" fill="#f4f5f7" />
      <rect x="19.6" y="8" width="2.8" height="24" rx="1.4" fill="#14143a" />
    </svg>
  );
}
