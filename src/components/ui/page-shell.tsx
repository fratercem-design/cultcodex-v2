interface PageShellProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function PageShell({ title, subtitle, children }: PageShellProps) {
  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      <div className="mb-8">
        <h1 className="font-mono font-bold text-[clamp(44px,6.4vw,92px)] text-ink">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 font-mono text-sm text-text-muted">{subtitle}</p>
        )}
      </div>
      {children}
    </div>
  );
}
