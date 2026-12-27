// @vitest-environment node
import { describe, expect, it } from "vitest";
import { swapChapter, swapText } from "../psychenomicon-word-swap";
import { checkRewrite, findSlop, type ChapterProse } from "@/lib/psychenomicon-slop";

const s = (t: string) => swapText(t).text;

describe("swapText", () => {
  it("swaps verbs by tense", () => {
    expect(s("Psyche leverages his earnestness.")).toBe("Psyche uses his earnestness.");
    expect(s("The moment underscores his need.")).toBe("The moment highlights his need.");
    expect(s("A shift underscored by silence.")).toBe("A shift highlighted by silence.");
    expect(s("He delved into the archive.")).toBe("He dug into the archive.");
  });

  it("uses the participle after an auxiliary", () => {
    expect(s("The song was showcased at the panel.")).toBe("The song was shown at the panel.");
    expect(s("He has showcased it twice; he showcased it again.")).toBe("He has shown it twice; he showed it again.");
    expect(s("He had embarked on a new arc.")).toBe("He had begun a new arc.");
  });

  it("only swaps a bare leverage or foster in verb position", () => {
    expect(s("He tries to leverage the chat.")).toBe("He tries to use the chat.");
    expect(s("He has no leverage left.")).toBe("He has no leverage left.");
    expect(s("They want to foster trust.")).toBe("They want to build trust.");
    expect(s("They want to foster care for the cats.")).toBe("They want to foster care for the cats.");
  });

  it("swaps adjectives and fixes a/an", () => {
    expect(s("An intricate pattern and a profound shift.")).toBe("A detailed pattern and a deep shift.");
    expect(s("It was a crucial moment.")).toBe("It was an important moment.");
    expect(s("Profoundly tired.")).toBe("Deeply tired.");
  });

  it("swaps phrases", () => {
    expect(s("It is a testament to his patience.")).toBe("It is proof of his patience.");
    expect(s("He is navigating the tension.")).toBe("He is moving through the tension.");
    expect(s("He embarked on a new arc.")).toBe("He began a new arc.");
    expect(s("The theme resonates with Chapter 12.")).toBe("The theme connects with Chapter 12.");
  });

  it("leaves quotes and apostrophes alone", () => {
    expect(s("He said 'a profound loss, I don't know' and laughed.")).toBe(
      "He said 'a profound loss, I don't know' and laughed.",
    );
    expect(s(`The chat said "this is profound stuff" twice; it was profound.`)).toBe(
      `The chat said "this is profound stuff" twice; it was deep.`,
    );
    expect(s("Psyche's profound fatigue.")).toBe("Psyche's deep fatigue.");
    expect(s("He said ‘a profound loss, I don’t know’ and Psyche’s profound fatigue showed.")).toBe(
      "He said ‘a profound loss, I don’t know’ and Psyche’s deep fatigue showed.",
    );
  });

  it("leaves words with no safe swap", () => {
    expect(s("A transformative night.")).toBe("A transformative night.");
  });
});

describe("swapChapter", () => {
  const CH: ChapterProse = {
    canonText: "Psyche leverages his earnestness to foster connection, a profound shift.",
    interpretationText: "The interplay of grief and humor underscores his resilience.",
    mythicText: "Plain mythic text.",
    emergingSignals: ["A pivotal arc"],
  };

  it("clears the flagged words and passes the guards", () => {
    const res = swapChapter(CH)!;
    expect(checkRewrite(CH, res.after)).toEqual([]);
    expect(findSlop([res.after.canonText, res.after.interpretationText, ...res.after.emergingSignals].join(" "))).toEqual([]);
    expect(res.after.emergingSignals[0]).toBe("A key arc");
  });

  it("returns null when there is nothing to swap", () => {
    expect(swapChapter({ ...CH, canonText: "Plain.", interpretationText: "Plain.", emergingSignals: ["Plain"] })).toBeNull();
  });
});
