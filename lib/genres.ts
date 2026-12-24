export const GENRES = {
  reggae: {
    label: "Reggae",
    style: "Reggae song with a laid-back one-drop rhythm, offbeat guitar skank and deep bassline",
    example: "Sunny track about keeping faith through hard times",
    first: ["Irie", "Roots", "Lion", "Natty", "Zion", "Island"],
    last: ["Rebel", "Messenger", "Skanker", "Prophet", "Vibes", "Youth"],
  },
  hiphop: {
    label: "Hip-hop",
    style: "Hip-hop song with punchy drums, heavy bass and confident rap verses",
    example: "Hungry track about coming up from nothing",
    first: ["Lil", "Young", "Big", "MC", "King", "Ghost"],
    last: ["Cipher", "Flux", "Verse", "Kane", "Hustle", "Nova"],
  },
  afrobeats: {
    label: "Afrobeats",
    style: "Afrobeats song with syncopated percussion, warm synths and a catchy melodic hook",
    example: "Feel-good track about celebrating with friends",
    first: ["Ayo", "Zaddy", "Odo", "Wavy", "Ife", "Jaiye"],
    last: ["Blaze", "Banty", "Melody", "Starr", "Kayz", "Wizzy"],
  },
} as const;

export type Genre = keyof typeof GENRES;
export const isGenre = (v: unknown): v is Genre => typeof v === "string" && Object.hasOwn(GENRES, v);

const pick = (list: readonly string[]) => list[Math.floor(Math.random() * list.length)];
export const artistName = (g: Genre) => `${pick(GENRES[g].first)} ${pick(GENRES[g].last)}`;
