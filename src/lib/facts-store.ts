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

export type QuizQuestion = {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
};

export type DailyBatch = {
  date: string;
  prefsKey: string;
  language?: "en" | "bn" | "ar";
  facts: Fact[];
};

export type QuizBatch = {
  date: string;
  prefsKey: string;
  language?: "en" | "bn" | "ar";
  questions: QuizQuestion[];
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
const QUIZ_KEY = "lsf.quiz.v1";

export const todayKey = () => new Date().toISOString().slice(0, 10);

export const prefsKey = (p: Prefs) => `${p.topic}|${p.nicheLevel}|${p.tone}|${p.count}`;

function read<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or unavailable */
  }
}

export const loadPrefs = () => read<Prefs>(PREFS_KEY);
export const savePrefs = (p: Prefs) => write(PREFS_KEY, p);

export const loadBatch = () => read<DailyBatch>(BATCH_KEY);
export const saveBatch = (b: DailyBatch) => write(BATCH_KEY, b);

export const loadQuiz = () => read<QuizBatch>(QUIZ_KEY);
export const saveQuiz = (q: QuizBatch) => write(QUIZ_KEY, q);
