// The sample account shown in demo mode (see ./demo.ts). Everything here is
// invented -- no real people, accounts or conversations. Rows follow the shapes
// in ./supabase/database.types.ts so pages render them exactly like real ones.
import { CHARACTERS } from "./characters";
import type { Database, Tables } from "./supabase/database.types";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

// Timestamps are relative to today (UTC) so the sample account never looks
// stale and the dashboard's "this month" count isn't permanently zero.
function ago(days: number, time = "12:00", plusSeconds = 0) {
  const day = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
  return new Date(Date.parse(`${day}T${time}:00Z`) + plusSeconds * 1000).toISOString();
}

export const DEMO_USER = {
  id: id(1),
  email: "demo@example.com",
  user_metadata: { display_name: "Demo user" },
  app_metadata: {},
  aud: "authenticated",
};

// Past calls with Saanvi (the only character with a working voice). Turns
// alternate, Saanvi first.
const CALLS = [
  {
    daysAgo: 1,
    time: "21:40",
    minutes: 9,
    transcript: [
      "Hi! Aaj awaaz thodi tired lag rahi hai. Lamba din tha?",
      "Bahut. Kal subah team ke saamne presentation hai aur slides abhi tak final nahi hui.",
      "Presentation se pehle ki raat hamesha lambi lagti hai. Sabse zyada tension kis hisse ki hai?",
      "The Q&A. Mujhe lagta hai koi aisa sawaal pooch lega jiska jawab mere paas nahi hoga.",
      "That's a fair worry. Ek kaam karo -- teen sabse mushkil sawaal socho jo koi pooch sakta hai, aur unke jawab abhi bol ke practise karo. Aur agar koi naya sawaal aaye, toh \"I'll get back to you on that\" bilkul theek jawab hai.",
      "Hmm. That actually helps. Chalo ek try karte hain.",
      "Zaroor. Main sun rahi hoon -- pehla sawaal kya ho sakta hai?",
      "Why is the timeline three months and not two?",
      "Achha sawaal. Ab jawab do, aaraam se -- aur yaad rakhna, slides aapne banayi hain, aap inhe sabse achhe se jaante hain.",
    ],
  },
  {
    daysAgo: 3,
    time: "19:15",
    minutes: 12,
    transcript: [
      "Hi! Kaisi rahi dal ki trial run?",
      "Thodi patli thi, but edible. Anyway, I need help planning something.",
      "Edible is a strong start. Batao, kya plan karna hai?",
      "College friends ke saath Jaipur ja rahe hain next month. Two days only.",
      "Do din mein Jaipur achhe se ho sakta hai. Pehle din Amer Fort subah jaldi, phir shaam ko Nahargarh se sunset. Doosre din City Palace, Hawa Mahal aur Johari Bazaar.",
      "Nice. Khaane ke liye kuch must-try?",
      "Pyaaz kachori aur ek achhi si lassi toh banti hai. Dal baati churma bhi try karna -- ab toh aap dal ke expert hain.",
      "Ha, very funny. Okay, I'm writing this down.",
    ],
  },
  {
    daysAgo: 6,
    time: "08:05",
    minutes: 5,
    transcript: [
      "Good morning! Itni subah -- sab theek?",
      "Haan, sab theek. Weekend pe ghar waale aa rahe hain aur mujhe dal tadka banana seekhna hai.",
      "Bahut badhiya plan hai. Pehle yeh batao -- arhar dal hai ghar pe, ya moong?",
      "Arhar. Aur ek pressure cooker jisse mujhe thoda darr lagta hai.",
      "Cooker se dosti ho jaayegi. Dal ko do-teen seeti tak pakao, phir ghee mein jeera, lehsun aur sukhi laal mirch ka tadka. Namak aakhir mein chakh ke theek karna.",
      "Okay, that sounds doable. I'll try it tonight as a trial run.",
      "Perfect. Aaj trial, weekend pe final. Kal batana kaisi bani.",
    ],
  },
  {
    daysAgo: 11,
    time: "22:10",
    minutes: 6,
    transcript: [
      "Hi, I'm Saanvi. Before we start -- I'm an AI companion, not a person. Aap Hindi, English ya dono mein baat kar sakte hain. How's your evening going?",
      "Hi Saanvi. Pretty quiet, honestly. Just wanted to see how this works.",
      "Quiet evenings are underrated. Aaj din bhar kya kiya?",
      "Mostly office ka kaam. Thoda tired hoon, par theek hoon.",
      "Samajh sakti hoon. Kaam ke baad aap unwind kaise karte hain -- chai, music, ya bas chup-chaap baithna?",
      "Adrak wali chai, bina cheeni. Roz shaam ko.",
      "Noted -- adrak wali chai, no sugar. Achhi aadat hai. Kal phir baat karein?",
      "Sure, kal milte hain.",
    ],
  },
];

const MEMORIES = [
  { daysAgo: 1, source: "summary", content: "Has a team presentation coming up and gets nervous about the Q&A." },
  { daysAgo: 3, source: "summary", content: "Planning a two-day Jaipur trip with college friends next month." },
  { daysAgo: 6, source: "summary", content: "Learning to cook -- started with dal tadka for a family visit." },
  { daysAgo: 11, source: "explicit", content: "Likes adrak chai with no sugar in the evenings." },
  { daysAgo: 11, source: "summary", content: "Switches between Hindi and English mid-conversation." },
];

const AUDIT_LOG = [
  { daysAgo: 2, action: "character.deactivated", target: 13 },
  { daysAgo: 2, action: "character.activated", target: 13 },
  { daysAgo: 9, action: "character.updated", target: 11 },
];

// Both builders below run per call (cheap) rather than at module load, so the
// relative timestamps are computed at request time.

// What the admin page's user list shows (auth.users, not a public table).
export function demoUsers() {
  return [
    { ...DEMO_USER, created_at: ago(11, "22:04") },
    { id: id(2), email: "guest-one@example.com", created_at: ago(8, "10:30") },
    { id: id(3), email: "guest-two@example.com", created_at: ago(5, "17:45") },
    { id: id(4), email: "qa-tester@example.com", created_at: ago(2, "09:15") },
  ];
}

type DemoTables = { [T in keyof Database["public"]["Tables"]]?: Tables<T>[] };

export function demoTables(): DemoTables {
  const joined = ago(11, "22:04");
  const saanviId = id(11);

  return {
    profiles: [
      {
        id: DEMO_USER.id,
        display_name: "Demo user",
        date_of_birth: "1995-01-01",
        age_verified_at: joined,
        age_verification_method: "self_declared_dob",
        consent_version: "2026-11-07",
        consent_at: joined,
        is_admin: true,
        is_active: true,
        deleted_at: null,
        created_at: joined,
        updated_at: joined,
      },
    ],
    characters: CHARACTERS.map((c, i) => ({
      id: id(11 + i),
      slug: c.slug,
      display_name: c.name,
      personality_summary: c.tagline,
      voice_config: {},
      conversational_style: {},
      safety_config: {},
      is_active: true,
      created_at: joined,
      updated_at: joined,
    })),
    conversations: CALLS.map((call, i) => ({
      id: id(101 + i),
      user_id: DEMO_USER.id,
      character_id: saanviId,
      mode: "voice",
      started_at: ago(call.daysAgo, call.time),
      ended_at: ago(call.daysAgo, call.time, call.minutes * 60),
      created_at: ago(call.daysAgo, call.time),
      updated_at: ago(call.daysAgo, call.time, call.minutes * 60),
    })),
    messages: CALLS.flatMap((call, i) =>
      call.transcript.map((content, turn) => ({
        id: id(1000 + i * 100 + turn),
        conversation_id: id(101 + i),
        role: turn % 2 === 0 ? "assistant" : "user",
        content,
        heard_fully: turn % 2 === 0 ? true : null,
        created_at: ago(call.daysAgo, call.time, 5 + turn * 20),
      }))
    ),
    memories: MEMORIES.map((m, i) => ({
      id: id(201 + i),
      user_id: DEMO_USER.id,
      character_id: saanviId,
      content: m.content,
      source: m.source,
      created_at: ago(m.daysAgo, "23:00"),
    })),
    usage_events: CALLS.map((call, i) => ({
      id: id(301 + i),
      user_id: DEMO_USER.id,
      conversation_id: id(101 + i),
      event_type: "voice_minute",
      metadata: { duration_seconds: call.minutes * 60 },
      occurred_at: ago(call.daysAgo, call.time, call.minutes * 60),
    })),
    audit_log: AUDIT_LOG.map((entry, i) => ({
      id: id(401 + i),
      actor_user_id: DEMO_USER.id,
      action: entry.action,
      target_table: "characters",
      target_id: id(entry.target),
      detail: {},
      occurred_at: ago(entry.daysAgo, "11:20", i * 90),
    })),
  };
}
