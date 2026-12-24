import { PANEL } from "./panel";
import { STREAMER } from "./streamer";

/** The painted cards made about one person, matched by /people slug. */
export function cardsForPerson(personSlug: string) {
  return [...PANEL, ...STREAMER]
    .filter((c) => c.personSlug === personSlug)
    .map(({ slug, title, subtitle, flavourText }) => ({ slug, title, subtitle, flavourText }));
}
