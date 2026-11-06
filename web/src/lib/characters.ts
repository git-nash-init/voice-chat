// Mirrors the character bible in IMAGE_GENERATION_MANIFEST.md. This is a static
// seed for the landing page only -- the database table (DATABASE_SCHEMA.md
// `characters`) is the source of truth once Stage 9 seeds it; nothing here is
// hardcoded into the conversation engine.
export type CharacterTeaser = {
  slug: string;
  name: string;
  tagline: string;
  age: number;
};

export const CHARACTER_TEASERS: CharacterTeaser[] = [
  { slug: "saanvi", name: "Saanvi", tagline: "Sweet, caring, calm", age: 27 },
  { slug: "meher", name: "Meher", tagline: "Funny, playful, energetic", age: 26 },
  { slug: "ira", name: "Ira", tagline: "Intelligent, mature, professional", age: 34 },
  { slug: "naina", name: "Naina", tagline: "Friendly, supportive", age: 29 },
];
