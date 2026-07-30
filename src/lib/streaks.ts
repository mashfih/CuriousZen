export type StreakState = {
  lastOpen: string | null;
  streak: number;
  longest: number;
  totalDays: number;
  factsRead: number;
  quizzesTaken: number;
};

const KEY = "czen.streak.v1";

export const DEFAULT_STREAK: StreakState = {
  lastOpen: null,
  streak: 0,
  longest: 0,
  totalDays: 0,
  factsRead: 0,
  quizzesTaken: 0,
};

const dayKey = (d = new Date()) => d.toISOString().slice(0, 10);

function daysBetween(a: string, b: string) {
  const ms = Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z");
  return Math.round(ms / 86_400_000);
}

export function loadStreak(): StreakState {
  if (typeof window === "undefined") return DEFAULT_STREAK;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_STREAK;
    return { ...DEFAULT_STREAK, ...(JSON.parse(raw) as Partial<StreakState>) };
  } catch {
    return DEFAULT_STREAK;
  }
}

export function saveStreak(s: StreakState) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

/** Call once per app open. Advances the streak when the day changes. */
export function registerVisit(prev: StreakState = loadStreak()): StreakState {
  const today = dayKey();
  if (prev.lastOpen === today) return prev;
  const gap = prev.lastOpen ? daysBetween(prev.lastOpen, today) : null;
  const streak = gap === 1 ? prev.streak + 1 : 1;
  const next: StreakState = {
    ...prev,
    lastOpen: today,
    streak,
    longest: Math.max(prev.longest, streak),
    totalDays: prev.totalDays + 1,
  };
  saveStreak(next);
  return next;
}

export function addFactsRead(n: number, prev: StreakState = loadStreak()): StreakState {
  const next = { ...prev, factsRead: prev.factsRead + n };
  saveStreak(next);
  return next;
}

export function addQuizTaken(prev: StreakState = loadStreak()): StreakState {
  const next = { ...prev, quizzesTaken: prev.quizzesTaken + 1 };
  saveStreak(next);
  return next;
}

export type Badge = {
  id: string;
  label: string;
  blurb: string;
  emoji: string;
  earned: boolean;
  progress: number; // 0..1
};

export function badgesFor(s: StreakState): Badge[] {
  const mk = (
    id: string,
    label: string,
    emoji: string,
    value: number,
    goal: number,
    blurb: string,
  ): Badge => ({
    id,
    label,
    emoji,
    blurb,
    earned: value >= goal,
    progress: Math.max(0, Math.min(1, value / goal)),
  });

  return [
    mk("spark", "First Spark", "✨", s.totalDays, 1, "Open CuriousZen once"),
    mk("three", "Moonlit Trio", "🌙", s.streak, 3, "3-day streak"),
    mk("week", "Week of Wonder", "🌟", s.streak, 7, "7-day streak"),
    mk("fortnight", "Two Week Cat", "🐾", s.streak, 14, "14-day streak"),
    mk("month", "Lunar Cycle", "🌕", s.streak, 30, "30-day streak"),
    mk("reader50", "Fifty Facts", "📖", s.factsRead, 50, "Read 50 facts"),
    mk("reader250", "Fact Hoarder", "📚", s.factsRead, 250, "Read 250 facts"),
    mk("quiz5", "Quiz Curious", "🧠", s.quizzesTaken, 5, "Finish 5 quizzes"),
  ];
}
