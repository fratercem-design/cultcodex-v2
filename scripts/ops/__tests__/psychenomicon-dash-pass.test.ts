// @vitest-environment node
import { describe, expect, it } from "vitest";
import { checkDashFix, fixChapter, fixSentence, fixText } from "../psychenomicon-dash-pass";
import { findSlop, type ChapterProse } from "@/lib/psychenomicon-slop";

describe("fixSentence", () => {
  it("puts a plain aside between commas", () => {
    expect(fixSentence("The first song — cosmological and introspective — navigates identity.")).toBe(
      "The first song, cosmological and introspective, navigates identity.",
    );
  });

  it("uses parentheses when the aside has commas or quotes", () => {
    expect(fixSentence("Playful interactions with his cats — Trix, Freya, and Lenor — punctuated the opening.")).toBe(
      "Playful interactions with his cats (Trix, Freya, and Lenor) punctuated the opening.",
    );
    expect(fixSentence("Psyche followed her — 'tracked her down to her room' — and she left.")).toBe(
      "Psyche followed her ('tracked her down to her room') and she left.",
    );
  });

  it("keeps the comma before an appositive or a which clause after parentheses", () => {
    expect(fixSentence("He recommends a game — 'I Have No Mouth, But I Must Scream' — a horror title.")).toBe(
      "He recommends a game ('I Have No Mouth, But I Must Scream'), a horror title.",
    );
    expect(fixSentence("The register — a casual, flat one — which raises a question.")).toBe(
      "The register (a casual, flat one), which raises a question.",
    );
  });

  it("keeps punctuation that follows the second dash", () => {
    expect(fixSentence("He named them — all three — , then left.")).toBe("He named them, all three, then left.");
  });

  it("handles dashes without spaces", () => {
    expect(fixSentence("The song—warm and strange—ends softly.")).toBe("The song, warm and strange, ends softly.");
  });

  it("leaves one dash, three dashes, or a closing break alone", () => {
    expect(fixSentence("It is not ironic — it is precise.")).toBeNull();
    expect(fixSentence("A — b — c — d.")).toBeNull();
    expect(fixSentence("He said it twice — once softly — .")).toBeNull();
  });
});

describe("fixText", () => {
  it("never pairs dashes across two sentences joined by a closing quote", () => {
    const t = "Summer 'ran away — in rooms.' Psyche followed — and yelled.";
    expect(fixText(t).changes).toHaveLength(0);
  });

  it("keeps paragraph breaks", () => {
    const t = "One — two — three.\n\nFour — five — six.";
    expect(fixText(t).text).toBe("One, two, three.\n\nFour, five, six.");
  });
});

const CH: ChapterProse = {
  canonText:
    "The first song — cosmological and introspective — navigates questions of identity. " +
    "Psyche greets the one remaining presence — Onyx Packs — warmly, and settles in with coffee and his vape for the session.",
  interpretationText:
    "Psyche names himself as a partial cause of a conflict — 'that was my bad,' 'I shouldn't have been yelling' — which is new. It is personal — tired, apologetic.",
  mythicText: "The catechism plays to an empty room. It is not ironic — it is precise.",
  emergingSignals: ["Amanda — named for the first time as a moderator — enters through a truncated sentence"],
};

describe("fixChapter", () => {
  it("fixes every pair, keeps every word, and passes the guards", () => {
    const res = fixChapter(CH)!;
    expect(res.changes).toHaveLength(4);
    expect(checkDashFix(CH, res.after)).toEqual([]);
    expect(res.after.emergingSignals[0]).toBe(
      "Amanda, named for the first time as a moderator, enters through a truncated sentence",
    );
    expect(res.after.mythicText).toBe(CH.mythicText);
    expect(findSlop([res.after.canonText, res.after.interpretationText].join(" "))).toHaveLength(0);
  });

  it("returns null when there is nothing to fix", () => {
    expect(fixChapter({ ...CH, canonText: "Plain.", interpretationText: "Plain.", emergingSignals: ["Plain"] })).toBeNull();
  });
});

describe("checkDashFix", () => {
  it("rejects any change to the words", () => {
    const after = { ...CH, canonText: CH.canonText.replace("identity", "selfhood") };
    expect(checkDashFix(CH, after)).toContain("canonText: words changed");
  });
});
