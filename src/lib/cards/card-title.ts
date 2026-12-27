/** The tarot data stores titles in capitals; the pages set them as "Ace of Relics". */
export function cardTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/(^|\s)(\S)/g, (_, space: string, letter: string) => space + letter.toUpperCase())
    .replace(/ (Of|The|And)(?= )/g, (word) => word.toLowerCase());
}
