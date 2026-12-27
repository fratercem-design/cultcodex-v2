import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { JoinFreeLink } from "@/components/auth/join-free-link";
import { JOIN_FREE_HREF } from "@/lib/nav";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
const router = vi.hoisted(() => ({ push }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

describe("JoinFreeLink", () => {
  let answer: (user: unknown) => Promise<void>;
  let fail: () => Promise<void>;

  beforeEach(() => {
    push.mockClear();
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise<Response>((resolve, reject) => {
            answer = (user) => act(async () => resolve(Response.json({ user })));
            fail = () => act(async () => reject(new Error("timed out")));
          }),
      ),
    );
    render(<JoinFreeLink label="Join free" className="" />);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("sends a visitor to sign in", async () => {
    await answer(null);
    expect(screen.getByRole("link", { name: "Join free" }).getAttribute("href")).toBe(JOIN_FREE_HREF);
    expect(push).not.toHaveBeenCalled();
  });

  it("sends a signed-in member straight to their packs", async () => {
    await answer({ id: "u1" });
    const link = await screen.findByRole("link", { name: "Open your card packs" });
    expect(link.getAttribute("href")).toBe("/cards/packs");
  });

  it.each([
    ["a member to their packs", { id: "u1" }, "/cards/packs"],
    ["a visitor to sign in", null, JOIN_FREE_HREF],
  ])("holds an early click, then sends %s", async (_who, user, destination) => {
    // fireEvent returns false when the click's default was prevented.
    expect(fireEvent.click(screen.getByRole("link"))).toBe(false);
    expect(push).not.toHaveBeenCalled();
    await answer(user);
    await vi.waitFor(() => expect(push).toHaveBeenCalledExactlyOnceWith(destination));
  });

  it("falls back to sign in when the check fails", async () => {
    fireEvent.click(screen.getByRole("link"));
    await fail();
    await vi.waitFor(() => expect(push).toHaveBeenCalledExactlyOnceWith(JOIN_FREE_HREF));
  });
});
