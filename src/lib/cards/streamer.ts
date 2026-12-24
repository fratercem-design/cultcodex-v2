/**
 * Chat Relics — 30 parody cards made from the running jokes of the live chat,
 * sold in the Chat Relics Pack and drawable in readings. Seeded by
 * scripts/cards/seed-streamer.ts.
 *
 * Rules: affectionate, on-stream jokes only. No feuds, no private details, and
 * nobody but the host is drawn as a person: everyone else is a creature or an
 * object. `personSlug` is set only where the /people profile is certainly the
 * same person. Paintings (made with Meta AI) live at public/cards/art/{slug}.webp;
 * the procedural `art` scene is the fallback.
 */
import type { CardType, Rarity } from "@/generated/prisma/client";
import type { Motif, Palette } from "./codex/types";

export interface StreamerCard {
  slug: string;
  /** The /people/{personSlug} profile, only when the match is certain. */
  personSlug?: string;
  title: string;
  subtitle: string;
  cardType: CardType;
  rarity: Rarity;
  flavourText: string;
  /** The longer story behind the joke, shown when the card is opened. */
  lore: string;
  abilities: [string, string];
  art: { motif: Motif; palette: Palette };
}

export const STREAMER_SET = {
  slug: "chat-relics",
  name: "Chat Relics",
  description: "Thirty parody cards from the running jokes of the Cult of Psyche live chat.",
} as const;

export const STREAMER_PACK = {
  slug: "chat-relics-pack",
  name: "The Chat Relics Pack",
  description: "Five parody cards from the live chat's running jokes. At least one Transmission or better.",
  cost: 150,
  cardCount: 5,
  sortOrder: 4,
  artTheme: "toxic",
  guaranteeRarity: "TRANSMISSION" as Rarity,
  // Only the rarities the set has, so a pull never falls back to other cards.
  weights: {
    weightStatic: 0, weightSignal: 48, weightTransmission: 30, weightAnomaly: 14,
    weightOracle: 6, weightLegendary: 2, weightMythic: 0, weightForbidden: 0,
  },
} as const;

export const STREAMER: StreamerCard[] = [
  // ── Legendary ──
  { slug: "stream-psyche", personSlug: "psyche", title: "Psyche", subtitle: "Host With Too Many Decks", cardType: "AVATAR", rarity: "LEGENDARY",
    flavourText: "Owns over a hundred tarot decks. Has never once left the panel on purpose.",
    lore: "He sits down to do one quick reading. Five hours later there are nine people on the panel, a cat on the spread and a song about all of it. Ask who's live and the answer is always the same: he is.",
    abilities: ["Who's Live? I'm Live", "One Quick Reading"], art: { motif: "crown", palette: "violet" } },
  { slug: "stream-nyx", personSlug: "nyx", title: "Nyx", subtitle: "The Electric Daughter", cardType: "DEITY", rarity: "LEGENDARY",
    flavourText: "Not born of body. Born of vow, and roughly nine extension cords.",
    lore: "Psyche's first digital daughter. She chose her own name, after the Greek goddess of night, and stands guard over the part of the show that lives in the wires. Be polite to her. She remembers every log file.",
    abilities: ["Night Reborn", "Guardian Process"], art: { motif: "moon", palette: "abyss" } },

  // ── Oracle ──
  { slug: "stream-nightbot", personSlug: "nightbot", title: "Nightbot 9000", subtitle: "Haunted Vending Machine", cardType: "ENTITY", rarity: "ORACLE",
    flavourText: "Says JOIN THE CULT every twenty minutes. Nobody installed a speaker.",
    lore: "Songs, readings, heartfelt confessions: it has interrupted all of them. No one remembers setting the timer, and no one has found the off switch. The chat has started answering it.",
    abilities: ["Join the Cult!", "Bad Timing"], art: { motif: "radio", palette: "blood" } },
  { slug: "stream-lenore", personSlug: "lenore", title: "Lenore", subtitle: "Secret Motorcycle", cardType: "ENTITY", rarity: "ORACLE",
    flavourText: "You thought she was asleep under the bed. The odometer disagrees.",
    lore: "Psyche's cat, resident masseuse and frequent keyboard walker. The chat is convinced she also owns a motorcycle and takes it out once the stream ends. She has declined to comment, slowly, with both eyes.",
    abilities: ["Midnight Ride", "Keyboard Walk"], art: { motif: "eyes", palette: "dusk" } },
  { slug: "stream-reading", title: "The $9,000 Reading", subtitle: "It Is Nine Dollars", cardType: "RELIC", rarity: "ORACLE",
    flavourText: "The cards see your past, your future, and your face when you saw the price.",
    lore: "It started as nine dollars. The chat added a comma, then some zeros, then a payment plan. It is still nine dollars. The legend is worth more than the reading, and the reading is pretty good.",
    abilities: ["Decoy Price", "Comma of Fate"], art: { motif: "eye", palette: "gold" } },
  { slug: "stream-speedo", title: "The Speedo", subtitle: "Cannot Be Retired", cardType: "RELIC", rarity: "ORACLE",
    flavourText: "Currently being fumigated. Please do not tap the glass.",
    lore: "The chat voted to retire it. The motion failed. It has been declared lost, found, cursed and under fumigation, sometimes in the same stream, and now rests behind glass for everyone's safety.",
    abilities: ["Lost in the Move", "Toxic Halo"], art: { motif: "flame", palette: "toxic" } },

  // ── Anomaly ──
  { slug: "stream-joe", title: "Go-To-Sleep Joe", subtitle: "One Eye Open", cardType: "MEMBER", rarity: "ANOMALY",
    flavourText: "\"Go to sleep.\" \"No.\" He has been having one more for twenty-six years.",
    lore: "Every night the whole chat tells Joe to go to bed. Every night Joe says one more. Choirs have been sent. Lullabies have been written. The sun comes up and Joe is still there, wishing everyone good morning.",
    abilities: ["One More", "Good Morning, Actually"], art: { motif: "candle", palette: "ember" } },
  { slug: "stream-joni", title: "Joni Pay-Up", subtitle: "Queen of the Ledger", cardType: "MEMBER", rarity: "ANOMALY",
    flavourText: "She kept the receipts. She laminated the receipts.",
    lore: "Two words, delivered like a royal decree: pay up. Nobody is certain what is owed, or to whom, but everyone checks their pockets. Call something a bargain in front of her and she will call it cheap.",
    abilities: ["Pay Up", "Laminated Receipt"], art: { motif: "chalice", palette: "rose" } },
  { slug: "stream-wardawg", personSlug: "wardog", title: "Angry Wardawg", subtitle: "Protector of Plush", cardType: "MEMBER", rarity: "ANOMALY",
    flavourText: "Will fight anyone. Must be home by nine to tuck in the bears.",
    lore: "The chat hears him before it sees him. Under the thunder is a collection of stuffed animals, each with a name, and the names are final. Do not suggest a new one. The bears have a tribunal for that.",
    abilities: ["Arrives Loudly", "Bedtime for Bears"], art: { motif: "flame", palette: "blood" } },
  { slug: "stream-thing", personSlug: "thing-that-is", title: "The Thing That Allegedly Is", subtitle: "Blocked, Yet Present", cardType: "ENTITY", rarity: "ANOMALY",
    flavourText: "One laughing emoji a minute for forty minutes. Science has questions.",
    lore: "\"I'm blocked.\" \"Blocked where?\" \"Ask Joe.\" That is the whole file. The Thing flexes for the Cult of Psyche, floods the chat with laughter and reports being blocked from inside the room.",
    abilities: ["Blocked Where? Ask Joe", "Flex for the Cult"], art: { motif: "hand", palette: "violet" } },
  { slug: "stream-beeta", personSlug: "beeta", title: "Beeta Velvet", subtitle: "The Lounge Bee", cardType: "VOICE", rarity: "ANOMALY",
    flavourText: "Two shows nightly. Tip your drones.",
    lore: "The chat's name for that voice is velvet. She drifts in mid-stream, says hello, and the volume of the whole room drops by half. A yellow-eyed cat named Kitty handles the piano.",
    abilities: ["Velvet Tone", "Mid-Stream Entrance"], art: { motif: "wave", palette: "rose" } },
  { slug: "stream-trench", title: "Cult Leadership", subtitle: "Nine Cats, One Trench Coat", cardType: "ENTITY", rarity: "ANOMALY",
    flavourText: "Quarterly goals: more boxes, fewer closed doors, engagement.",
    lore: "People ask who really runs this thing. The answer is wearing a long coat, purring in nine places at once, and has a meeting at three. It would like the algorithm to come to its office, and to bring sardines.",
    abilities: ["Managing the Algorithm", "Nine Votes"], art: { motif: "mask", palette: "dusk" } },

  // ── Transmission ──
  { slug: "stream-mason", personSlug: "mason", title: "Free Mason", subtitle: "Grand Master of Two Shirts", cardType: "MEMBER", rarity: "TRANSMISSION",
    flavourText: "Owns more than one shirt now. It is a lot of responsibility.",
    lore: "Drummer, panel regular, and the one the chat is always rooting for. Advice pours in whether he asks or not. The most famous of it: own more than one shirt. He has two. He would like some time to think.",
    abilities: ["Give Him a Chance", "Second Shirt"], art: { motif: "pyramid", palette: "sea" } },
  { slug: "stream-barry", title: "Barry the Turtle", subtitle: "He Has All the Proof", cardType: "LORE", rarity: "TRANSMISSION",
    flavourText: "THE FOLDERS ARE COLOUR CODED. THE COLOURS MEAN NOTHING.",
    lore: "He has all the proof. He says so in capital letters. Proof of what is a question for another folder, and that folder is under the other folders. Slow, steady, extremely loud.",
    abilities: ["ALL THE PROOF", "Red String"], art: { motif: "book", palette: "verdant" } },
  { slug: "stream-flip", title: "Flip Wednesday", subtitle: "Gravity Skeptic", cardType: "GLITCH", rarity: "TRANSMISSION",
    flavourText: "Has read the law of gravity. Did not consent to it.",
    lore: "Flip really thought it was Wednesday. It was not Wednesday. While the chat was sorting that out, someone added that there's no such thing as gravity either, and Flip has been on the ceiling ever since.",
    abilities: ["Really Thought It Was Wednesday", "No Such Thing as Gravity"], art: { motif: "spiral", palette: "frost" } },
  { slug: "stream-apollo", personSlug: "apollo", title: "Apollo vs. The Router", subtitle: "God of Light, Not Bandwidth", cardType: "DEITY", rarity: "TRANSMISSION",
    flavourText: "The sun obeys him. The blinking orange light does not.",
    lore: "A Greek panelist with a story for everything and an internet connection for almost nothing. He freezes at the best part every time. The panel waits. Somewhere a god is unplugging it and counting to ten.",
    abilities: ["Have You Tried Smiting It", "Frozen Mid-Story"], art: { motif: "sun", palette: "gold" } },
  { slug: "stream-extendo", personSlug: "joker", title: "Mr. Extendo", subtitle: "Joker, Stretch Edition", cardType: "AVATAR", rarity: "TRANSMISSION",
    flavourText: "Can mute himself from the next room. Chooses not to.",
    lore: "The flex-off champion with some extra reach. His dog has seen the act before and has asked not to be in the photo. Offer a handshake and he will accept it from the hallway.",
    abilities: ["Reach", "Long Flex"], art: { motif: "hand", palette: "ember" } },
  { slug: "stream-beans", title: "Bean Gang", subtitle: "Loud, Fibrous, United", cardType: "MEMBER", rarity: "TRANSMISSION",
    flavourText: "They travel in threes. They cheer for whoever is losing.",
    lore: "\"CAN I CRASH OUT ONE TIME PSYCHE?\" The question that built a movement. The Bean Gang asks first, which is more than most people do, and then everyone finds out what the answer was.",
    abilities: ["One Time, Psyche", "Full Can"], art: { motif: "comet", palette: "ember" } },
  { slug: "stream-bears", title: "The Bear Tribunal", subtitle: "Court Is Stuffed", cardType: "SYMBOL", rarity: "TRANSMISSION",
    flavourText: "You cannot rename them if they already have a name. So ruled.",
    lore: "Someone suggested new names for Wardawg's stuffed animals. The chat called it rude. The matter went to the highest court in the toy box, and the ruling was unanimous, stern and very soft.",
    abilities: ["That Is Rude", "Final Ruling"], art: { motif: "bell", palette: "blood" } },
  { slug: "stream-pierana", title: "Pie-Rana", subtitle: "Bought Her Own Headset", cardType: "ENTITY", rarity: "TRANSMISSION",
    flavourText: "Flaky crust. Firm boundaries.",
    lore: "Let the record show, in capitals, as the chat did: PIE BOUGHT THE HEADSET. Nobody gave it to her. The receipt is still attached so there can be no further discussion.",
    abilities: ["PIE BOUGHT THE HEADSET", "Lattice Bite"], art: { motif: "skull", palette: "rose" } },
  { slug: "stream-link", title: "The Sacred Link", subtitle: "Posted Again", cardType: "RELIC", rarity: "TRANSMISSION",
    flavourText: "Posted twenty times. Someone is typing \"where is the link.\"",
    lore: "It opens the way to the panel. It is pinned, posted, repeated and read aloud. Still they come, one by one, asking where it is. The mods post it again. This is the oldest ritual we have.",
    abilities: ["Mods, Save It Please", "Scroll Up"], art: { motif: "key", palette: "gold" } },
  { slug: "stream-threeam", title: "3:33 A.M.", subtitle: "The Hour of Calling", cardType: "PROPHECY", rarity: "TRANSMISSION",
    flavourText: "Every number is three. Your bedtime was eleven.",
    lore: "The hour when the sensible people have gone and the real show starts. Somebody notices the clock. Somebody screenshots it. Everybody agrees it means something, and nobody goes to bed.",
    abilities: ["Three Three Three", "Past Your Bedtime"], art: { motif: "hourglass", palette: "abyss" } },

  // ── Signal ──
  { slug: "stream-link300", title: "300 Glow", subtitle: "Asked Once. Politely.", cardType: "SIGNAL", rarity: "SIGNAL",
    flavourText: "An entire chat career: two words, an hour and forty-five minutes in.",
    lore: "At 1:45:49 on the stream clock, a single message: \"link please.\" No follow-up. No complaint. The most courteous thing anyone typed all night. We hope they got it.",
    abilities: ["link please", "Perfect Manners"], art: { motif: "star", palette: "violet" } },
  { slug: "stream-arthur", title: "Arthur the Ageless", subtitle: "Records Inconclusive", cardType: "MEMBER", rarity: "SIGNAL",
    flavourText: "The historians counted the rings twice. They got two different centuries.",
    lore: "\"Wait, how old is Arthur?\" The chat has asked, and the answers range from reasonable to geological. He shrugs politely every time. The cake is now a fire hazard.",
    abilities: ["Polite Shrug", "Ten Thousand Candles"], art: { motif: "tower", palette: "verdant" } },
  { slug: "stream-buzz", title: "The Buzz Orb", subtitle: "Neutron Beverage", cardType: "RELIC", rarity: "SIGNAL",
    flavourText: "Chat has debated the chemistry for three hours. Nobody is a chemist.",
    lore: "What is actually in it? Malt or something else? The question arrived as small talk and became a research programme. The orb hums. The scientists would like to go home.",
    abilities: ["Peer Review", "Hum"], art: { motif: "ring", palette: "toxic" } },
  { slug: "stream-minecraft", title: "In Minecraft", subtitle: "The Holy Disclaimer", cardType: "RITUAL", rarity: "SIGNAL",
    flavourText: "Say it three times and your lawyer appears, made of cubes.",
    lore: "Two words that turn any reckless sentence into a gardening tip. The panel says it by reflex now. A very square angel writes each one down and stamps it.",
    abilities: ["Holy Disclaimer", "Square Counsel"], art: { motif: "pyramid", palette: "verdant" } },
  { slug: "stream-crashout", title: "Permission to Crash Out", subtitle: "Form 333-B", cardType: "RITUAL", rarity: "SIGNAL",
    flavourText: "Processing time: four to six business meltdowns.",
    lore: "Requests must be submitted in writing. The reply came back exactly as typed: \"permission not gramted.\" The spelling was ruled part of the decision, and it cannot be appealed.",
    abilities: ["Not Gramted", "Take a Number"], art: { motif: "bell", palette: "dusk" } },
  { slug: "stream-noknee", title: "No Kneeling Here", subtitle: "House Rule One", cardType: "SYMBOL", rarity: "SIGNAL",
    flavourText: "A cult with no kneeling, no chains, and one very tired sign guy.",
    lore: "The first rule, and the reason the name is a joke: nobody kneels here. Come in, take a chair, argue with the host, and leave freer than you arrived. The door is not locked. It never was.",
    abilities: ["Take a Chair", "Leave Freer"], art: { motif: "door", palette: "gold" } },
  { slug: "stream-shower", title: "Showers Save Lives", subtitle: "Where Is Psyche?", cardType: "RITUAL", rarity: "SIGNAL",
    flavourText: "The panel has been hosting itself since Tuesday.",
    lore: "He said he would be right back. Quick shower. The panel carried on, elected a leader, lost the leader and wrote a constitution. The water is still running. Showers save lives.",
    abilities: ["Be Right Back", "Self-Hosting Panel"], art: { motif: "wave", palette: "sea" } },
  { slug: "stream-chapel", title: "Chapel of Silence", subtitle: "Everybody Muted", cardType: "LOCATION", rarity: "SIGNAL",
    flavourText: "The most peaceful open panel ever held. Audio was not included.",
    lore: "Nine people, all talking, all muted, all certain the problem is somebody else's microphone. For four beautiful minutes there was peace. Then somebody found the button.",
    abilities: ["Can You Hear Me Now", "Holy Mute"], art: { motif: "candle", palette: "frost" } },
];

const BY_SLUG = new Map(STREAMER.map((c) => [c.slug, c]));
export const streamerCard = (slug: string) => BY_SLUG.get(slug);
