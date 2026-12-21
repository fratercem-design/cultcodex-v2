/**
 * The big search field from the canvas. A plain GET form, so it works before
 * (and without) JavaScript and lands on /search?q=… like every other entry.
 */
export function SearchBox({
  id = "q",
  label = "Search what anyone said",
  defaultValue,
  placeholder = "A word, a guest, an exact phrase",
  hidden,
  labelClassName = "cx-label",
}: {
  id?: string;
  label?: string;
  defaultValue?: string;
  placeholder?: string;
  /** Extra query parameters to carry through, such as the selected result type. */
  hidden?: Record<string, string | undefined>;
  labelClassName?: string;
}) {
  return (
    <form action="/search" method="get" role="search" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <label htmlFor={id} className={labelClassName}>
        {label}
      </label>
      <div className="cx-search-row">
        <input
          id={id}
          name="q"
          type="search"
          className="cx-input"
          defaultValue={defaultValue}
          placeholder={placeholder}
          autoComplete="off"
          enterKeyHint="search"
        />
        {Object.entries(hidden ?? {}).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
        <button type="submit" className="cx-btn cx-btn-lg cx-btn-ink">
          Search
        </button>
      </div>
    </form>
  );
}
