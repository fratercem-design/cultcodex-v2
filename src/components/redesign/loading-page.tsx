/** Light loading state for the redesigned routes: a band and quiet rows. */
export function CxLoading({ label = "Loading" }: { label?: string }) {
  return (
    <div className="cx" aria-busy="true">
      <div className="cx-band-yellow">
        <div className="cx-wrap" style={{ paddingTop: 48, paddingBottom: 48 }}>
          <p className="cx-display cx-h1-md" style={{ opacity: 0.35 }}>{label}</p>
        </div>
      </div>
      <div className="cx-wrap" style={{ paddingTop: 40, paddingBottom: 96 }}>
        <div className="cx-rows" aria-hidden="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="cx-row" style={{ minHeight: 72 }}>
              <span style={{ display: "block", height: 18, width: `${60 - i * 6}%`, background: "#e3e5ee", borderRadius: 4 }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
