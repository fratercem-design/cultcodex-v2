import { describe, expect, it } from "vitest";
import { cardTitle } from "../card-title";

describe("cardTitle", () => {
  it("sets capitals as a title and keeps the small words small", () => {
    expect(cardTitle("THE VEILED ORACLE")).toBe("The Veiled Oracle");
    expect(cardTitle("ACE OF RELICS")).toBe("Ace of Relics");
    expect(cardTitle("CHAOS")).toBe("Chaos");
  });
});
