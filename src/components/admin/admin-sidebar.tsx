"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: "\uD83D\uDCCA" },
  { href: "/admin/analytics", label: "Analytics", icon: "\uD83D\uDCCA" },
  { href: "/admin/episodes", label: "Episodes", icon: "\uD83C\uDFAC" },
  { href: "/admin/people", label: "People", icon: "\uD83D\uDC64" },
  { href: "/admin/lore", label: "Lore", icon: "\uD83D\uDCDC" },
  { href: "/admin/topics", label: "Topics", icon: "\uD83C\uDFF7\uFE0F" },
  { href: "/admin/series", label: "Series", icon: "\uD83D\uDCDA" },
  { href: "/admin/comments", label: "Comments", icon: "\uD83D\uDCAC" },
  { href: "/admin/live", label: "Live Stream", icon: "\uD83D\uDD34" },
  { href: "/admin/psychenomicon", label: "Psychenomicon", icon: "\u03C8" },
  { href: "/admin/users", label: "Users", icon: "\uD83D\uDC65" },
  { href: "/admin/leads", label: "Leads", icon: "\u2709" },
  { href: "/admin/signals", label: "Signals", icon: "\u25C8" },
  { href: "/admin/annotations", label: "Annotations", icon: "\u270E" },
  { href: "/admin/claps", label: "Clap Tokens", icon: "\uD83D\uDC4F" },
  { href: "/admin/sync", label: "Sync & Ingest", icon: "\u21BB" },
];

interface AdminSidebarProps {
  userName?: string | null;
  userAvatar?: string | null;
}

export function AdminSidebar({ userName, userAvatar }: AdminSidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-border bg-surface md:sticky md:top-0 md:h-screen md:w-60 md:border-b-0 md:border-r">
      {/* Header */}
      <div className="hidden border-b border-border px-4 py-4 md:block">
        <h1 className="font-display text-sm font-bold text-accent-gold-text">
          CULT CODEX
        </h1>
        <p className="font-mono text-[12px] text-text-muted">Admin Panel</p>
      </div>

      {/* Nav */}
      <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-2 py-2 md:block md:flex-1 md:overflow-y-auto md:py-3">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded px-3 py-2 font-mono text-xs transition-colors ${
              isActive(item.href)
                ? "bg-accent-gold/10 text-accent-gold-text"
                : "text-text-muted hover:bg-elevated hover:text-text-primary"
            }`}
          >
            <span className="text-sm">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Footer */}
      <div className="hidden border-t border-border px-4 py-3 md:block">
        <div className="flex items-center gap-2 mb-2">
          {userAvatar ? (
            <img
              src={userAvatar}
              alt={userName ?? ""}
              className="h-6 w-6 rounded-full"
            />
          ) : (
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-purple/20 font-mono text-[12px] text-accent-violet-text">
              {userName?.[0]?.toUpperCase() ?? "?"}
            </div>
          )}
          <span className="font-mono text-xs text-text-primary truncate">
            {userName ?? "Admin"}
          </span>
        </div>
        <Link
          href="/"
          className="flex items-center gap-1.5 font-mono text-[12px] text-text-muted hover:text-accent-gold-text transition-colors"
        >
          ← Back to Site
        </Link>
      </div>
    </aside>
  );
}
