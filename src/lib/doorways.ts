/** The six questions a newcomer can start from. Used by /start-here and the home page. */
export const DOORWAYS = [
  {
    title: "Consciousness & Reality",
    art: "/images/press/door-self.svg",
    artAlt: "A mirror holding a butterfly and an open eye",
    question: "What is the self, really?",
    description:
      "Non-duality, the hard problem, simulation theory, psychedelics, death, dreams. The episodes where Psyche wrestles with what it means to be aware.",
    href: "/collections/consciousness-and-reality",
  },
  {
    title: "AI & The Future",
    art: "/images/press/door-ai.svg",
    artAlt: "A robot with a single watching eye",
    question: "What's coming for us?",
    description:
      "AI awakening, machine gods, post-human futures, the intelligence explosion. Transmissions from the edge of what's arriving.",
    href: "/collections/ai-and-the-future",
  },
  {
    title: "Occult & Hidden Knowledge",
    art: "/images/press/door-occult.svg",
    artAlt: "A keyhole opening onto a night sky",
    question: "What's been buried on purpose?",
    description:
      "Tarot, alchemy, Mahavidyas, hermeticism, chaos magick, astrology. The esoteric lineages the cult keeps returning to.",
    href: "/collections/occult-and-hidden-knowledge",
  },
  {
    title: "Human Behavior",
    art: "/images/press/door-behavior.svg",
    artAlt: "A smiling mask and a weeping mask",
    question: "Why do people do what they do?",
    description:
      "Narcissism, shadow work, relationships, addiction, identity. Psychological autopsies with zero polish.",
    href: "/collections/human-behavior",
  },
  {
    title: "Wild Conversations",
    art: "/images/press/door-wild.svg",
    artAlt: "A crowd raising microphones around a fire",
    question: "What happens when the filter dies?",
    description:
      "Open panels, Troll Tribunal, legendary guests, chaos streams. Where the script gets thrown out and the cult does what it does best.",
    href: "/collections/wild-conversations",
  },
  {
    title: "Lore Archive",
    art: "/images/press/door-lore.svg",
    artAlt: "A butterfly rising from an open book",
    question: "What keeps getting referenced?",
    description:
      "Running myths, recurring entities, cult in-jokes, and the growing mythology the archive has catalogued since the show's return.",
    href: "/lore",
  },
] as const;
