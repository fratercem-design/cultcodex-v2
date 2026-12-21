import Link from "next/link";
import { UserMenuLoader } from "@/components/auth/user-menu-loader";
import { BrandMark } from "./brand-mark";
import { HeaderNav } from "./header-nav";
import { LiveStrip } from "./live-strip";

/**
 * Site header from the redesign canvas: live strip, wordmark, six links.
 * The canvas has no account control; sign-in is kept as a small item after
 * the links so members can still reach their account from every page.
 */
export function SiteHeader() {
  return (
    <header className="cx-header">
      <LiveStrip />
      <div className="cx-wrap cx-header-bar">
        <Link href="/" className="cx-brand">
          <BrandMark />
          <span>Cult Codex</span>
        </Link>
        <div className="cx-nav-wrap">
          <HeaderNav />
          <div className="cx-account">
            <UserMenuLoader />
          </div>
        </div>
      </div>
    </header>
  );
}
