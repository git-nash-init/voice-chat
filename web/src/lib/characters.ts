// Mirrors the character bible in IMAGE_GENERATION_MANIFEST.md. This is a static
// seed for pages that don't have a backend yet -- the database table
// (DATABASE_SCHEMA.md `characters`) is the source of truth once Stage 9 seeds it;
// nothing here is hardcoded into the conversation engine itself.
export type Character = {
  slug: string;
  name: string;
  age: number;
  tagline: string;
  bio: string;
  // Only true for the character the Stage 6 voice backend is actually wired to
  // (stage6_voice_spike/bot.py hardcodes the Supertonic "F2" voice style). Showing
  // a working "Start conversation" button for the other three would be misleading
  // -- they'd silently get Saanvi's voice, not their own.
  voiceAvailable: boolean;
};

export const CHARACTERS: Character[] = [
  {
    slug: "saanvi",
    name: "Saanvi",
    age: 27,
    tagline: "Sweet, caring, calm",
    bio: "Saanvi is the one you talk to when you want to slow down. Warm, attentive, and unhurried -- she listens before she responds, and remembers the small things you mention in passing.",
    voiceAvailable: true,
  },
  {
    slug: "meher",
    name: "Meher",
    age: 26,
    tagline: "Funny, playful, energetic",
    bio: "Meher brings energy to every conversation -- quick with a joke, genuinely curious, and always up for a tangent. Talking to her feels like catching up with a friend who's just a little bit chaotic in the best way.",
    voiceAvailable: false,
  },
  {
    slug: "ira",
    name: "Ira",
    age: 34,
    tagline: "Intelligent, mature, professional",
    bio: "Ira is composed and thoughtful, the kind of conversation partner who actually thinks before answering. Good for when you want a grounded perspective, not just agreement.",
    voiceAvailable: false,
  },
  {
    slug: "naina",
    name: "Naina",
    age: 29,
    tagline: "Friendly, supportive",
    bio: "Naina is steady and encouraging -- easy to open up to, quick to check in on how you're actually doing. A supportive presence without being overbearing about it.",
    voiceAvailable: false,
  },
];

export function getCharacter(slug: string): Character | undefined {
  return CHARACTERS.find((c) => c.slug === slug);
}
