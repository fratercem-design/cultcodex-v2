"use client";

import { useState } from "react";
import Link from "next/link";
import { JOIN_FREE_HREF } from "@/lib/nav";

interface UserMenuProps {
  user: {
    id: string;
    displayName: string;
    avatarUrl: string | null;
    role: string;
  } | null;
}

export function UserMenu({ user }: UserMenuProps) {
  const [open, setOpen] = useState(false);

  if (!user) {
    return (
      <div className="flex items-center gap-4">
        {/* No room beside the brand on a phone; the footer links it there. */}
        <Link
          href="/auth/signin"
          className="hidden min-h-11 items-center text-base font-semibold underline-offset-8 hover:underline sm:inline-flex"
        >
          Sign in
        </Link>
        <Link
          href={JOIN_FREE_HREF}
          className="press-btn press-btn-sm whitespace-nowrap bg-press-ink text-white hover:bg-press-blue"
        >
          Join free
        </Link>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex min-h-11 items-center gap-2 rounded-[10px] border-2 border-press-ink px-3 text-base font-semibold hover:bg-press-pale"
      >
        {user.avatarUrl ? (
          <img src={user.avatarUrl} alt="" className="size-6 rounded-full" />
        ) : (
          <div className="flex size-6 items-center justify-center rounded-full bg-accent-gold/20 text-[12px] text-accent-gold-text">
            {user.displayName[0]?.toUpperCase()}
          </div>
        )}
        <span className="max-w-[100px] truncate">{user.displayName}</span>
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-1 w-56 rounded-[10px] border-[3px] border-press-ink bg-white py-1">
          <div className="px-3 py-2 border-b border-border">
            <p className="truncate font-bold">{user.displayName}</p>
            <p className="text-[12px] text-text-muted font-mono">{user.role.toUpperCase()}</p>
          </div>
          <Link
            href={`/user/${user.id}`}
            className="block w-full px-3 py-2 text-left text-base text-text-primary hover:bg-elevated transition-colors"
            onClick={() => setOpen(false)}
          >
            Profile
          </Link>
          <Link
            href="/codex"
            className="block w-full px-3 py-2 text-left text-base font-bold text-accent-gold-text hover:bg-elevated transition-colors"
            onClick={() => setOpen(false)}
          >
            ✦ Your Codex
          </Link>
          <Link
            href="/settings/profile"
            className="block w-full px-3 py-2 text-left text-base text-accent-gold-text hover:bg-elevated transition-colors"
            onClick={() => setOpen(false)}
          >
            ✦ Member Profile
          </Link>
          <Link
            href="/rank"
            className="block w-full px-3 py-2 text-left text-base text-text-primary hover:bg-elevated transition-colors"
            onClick={() => setOpen(false)}
          >
            ▲ Your Rank
          </Link>
          <Link
            href="/quests"
            className="block w-full px-3 py-2 text-left text-base text-text-primary hover:bg-elevated transition-colors"
            onClick={() => setOpen(false)}
          >
            ◈ The Trials
          </Link>
          <Link
            href="/members"
            className="block w-full px-3 py-2 text-left text-base text-text-muted hover:bg-elevated transition-colors"
            onClick={() => setOpen(false)}
          >
            Member Roll
          </Link>
          <Link
            href="/settings/notifications"
            className="block w-full px-3 py-2 text-left text-base text-text-primary hover:bg-elevated transition-colors"
            onClick={() => setOpen(false)}
          >
            Notifications
          </Link>
          <div className="border-t border-border my-1" />
          <Link
            href="/premium"
            className="block w-full px-3 py-2 text-left text-base font-bold text-accent-gold-text hover:bg-elevated transition-colors"
            onClick={() => setOpen(false)}
          >
            ✦ Premium
          </Link>
          <form action="/api/auth/signout" method="POST">
            <button
              type="submit"
              className="w-full px-3 py-2 text-left text-base text-accent-crimson-text hover:bg-elevated transition-colors"
              onClick={() => setOpen(false)}
            >
              Sign Out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
