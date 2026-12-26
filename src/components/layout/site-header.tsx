import { UserMenuLoader } from "@/components/auth/user-menu-loader";
import { MainNav } from "@/components/layout/main-nav";
import { SigilLongPress } from "@/components/layout/sigil-long-press";

/**
 * Site header: the brand, four links, search and the user menu.
 *
 * The session is loaded client-side (UserMenuLoader) rather than read from the
 * cookie during server render, so the shell and every public page under it
 * stay statically renderable and edge-cacheable.
 */
export function SiteHeader() {
  return (
    <header className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-1.5 px-5 py-3.5">
      {/* Long-press opens the radial dial on touch devices. */}
      <SigilLongPress />
      <div className="order-last w-full md:order-none md:ml-auto md:w-auto">
        <MainNav />
      </div>
      <UserMenuLoader />
    </header>
  );
}
