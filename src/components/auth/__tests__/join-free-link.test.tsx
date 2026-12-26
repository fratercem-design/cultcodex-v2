import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { JoinFreeLink } from "@/components/auth/join-free-link";
import { JOIN_FREE_HREF } from "@/lib/nav";

const session = (user: unknown) => vi.stubGlobal("fetch", vi.fn(async () => Response.json({ user })));

describe("JoinFreeLink", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("sends a visitor to sign in", () => {
    session(null);
    render(<JoinFreeLink label="Join free" className="" />);
    expect(screen.getByRole("link", { name: "Join free" }).getAttribute("href")).toBe(JOIN_FREE_HREF);
  });

  it("sends a signed-in member straight to their packs", async () => {
    session({ id: "u1" });
    render(<JoinFreeLink label="Join free" className="" />);
    const link = await screen.findByRole("link", { name: "Open your card packs" });
    expect(link.getAttribute("href")).toBe("/cards/packs");
  });
});
