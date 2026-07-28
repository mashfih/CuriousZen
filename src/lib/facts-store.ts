export type Tone = "playful" | "plain" | "comedic" | "interactive";

export type Prefs = {
  topic: string;
  nicheLevel: number;
  tone: Tone;
  count: number;
};

export type Fact = {
  headline: string;
  body: string;
  tag: string;
};

export type DailyBatch = {
  date: string;
  prefsKey: string;
  facts: Fact[];
};

export const TONES: { value: Tone; label: string; blurb: string }[] = [
  { value: "playful", label: "Playful", blurb: "Warm, curious, a little whimsical" },
  { value: "plain", label: "Plain", blurb: "Just the fact. No garnish." },
  { value: "comedic", label: "Comedic", blurb: "Dry, absurd, punchline-first" },
  { value: "interactive", label: "Interactive", blurb: "Asks you something, then reveals" },
];

export const NICHE_LABELS = [
  "Broad strokes",
  "Enthusiast",
  "Hobbyist deep-cut",
  "Practitioner obscure",
  "Nichest of niche",
];

const PREFS_KEY = "lsf.prefs.v1";
const BATCH_KEY = "lsf.batch.v1";

export const todayKey = () => new Date().toISOString().slice(0, 10);

export const prefsKey = (p: Prefs) => `${p.topic}|${p.nicheLevel}|${p.tone}|${p.count}`;

export function loadPrefs(): Prefs | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    return raw ? (JSON.parse(raw) as Prefs) : null;
  } catch {
    return null;
  }
}

export function savePrefs(p: Prefs) {
  window.localStorage.setItem(PREFS_KEY, JSON.stringify(p));
}

export function loadBatch(): DailyBatch | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(BATCH_KEY);
    return raw ? (JSON.parse(raw) as DailyBatch) : null;
  } catch {
    return null;
  }
}

export function saveBatch(b: DailyBatch) {
  window.localStorage.setItem(BATCH_KEY, JSON.stringify(b));
}
