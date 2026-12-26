"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { NAV_LINKS, NAV_SHORTCUTS } from "@/lib/nav";

export function MainNav() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent): void {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable) return;
      }
      const href = NAV_SHORTCUTS[event.key];
      if (href) {
        event.preventDefault();
        router.push(href);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  return (
    <nav aria-label="Main" className="flex flex-wrap items-center justify-between gap-x-3 text-base font-semibold sm:justify-start sm:gap-x-[clamp(14px,2vw,26px)] sm:text-lg">
      {NAV_LINKS.map((link) => {
        const active = pathname === link.href || !!pathname?.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center decoration-press-red decoration-[3px] underline-offset-8 hover:underline ${active ? "underline" : ""}`}
          >
            {link.label}
          </Link>
        );
      })}
      <Link
        href="/search"
        aria-label="Search the archive"
        aria-current={pathname === "/search" ? "page" : undefined}
        className="inline-flex size-11 items-center justify-center rounded-[10px] hover:bg-press-pale"
      >
        <Search aria-hidden="true" className="size-6" strokeWidth={2.5} />
      </Link>
    </nav>
  );
}
