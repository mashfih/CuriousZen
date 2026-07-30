import { supabase } from "@/integrations/supabase/client";
import { loadAppearance, type Appearance } from "@/lib/appearance";
import { loadBatch, loadPrefs, loadQuiz, savePrefs, saveBatch, saveQuiz } from "@/lib/facts-store";
import { loadReminder, saveReminder } from "@/lib/notifications";
import { loadStreak, saveStreak, type StreakState } from "@/lib/streaks";

export type BackupFile = {
  app: "curiouszen";
  version: 1;
  exportedAt: string;
  prefs: unknown;
  appearance: Appearance;
  batch: unknown;
  quiz: unknown;
  streak: StreakState;
  reminder: unknown;
  history: { topic: string; headline: string; body: string; tag: string | null }[];
};

export async function buildBackup(includeHistory: boolean): Promise<BackupFile> {
  let history: BackupFile["history"] = [];
  if (includeHistory) {
    const { data } = await supabase
      .from("seen_facts")
      .select("topic, headline, body, tag")
      .limit(2000);
    history = data ?? [];
  }
  return {
    app: "curiouszen",
    version: 1,
    exportedAt: new Date().toISOString(),
    prefs: loadPrefs(),
    appearance: loadAppearance(),
    batch: loadBatch(),
    quiz: loadQuiz(),
    streak: loadStreak(),
    reminder: loadReminder(),
    history,
  };
}

export function downloadBackup(file: BackupFile) {
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `curiouszen-backup-${file.exportedAt.slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function restoreBackup(raw: string, userId: string | null) {
  const parsed = JSON.parse(raw) as BackupFile;
  if (parsed?.app !== "curiouszen") throw new Error("Not a CuriousZen backup file.");

  if (parsed.prefs) savePrefs(parsed.prefs as never);
  if (parsed.batch) saveBatch(parsed.batch as never);
  if (parsed.quiz) saveQuiz(parsed.quiz as never);
  if (parsed.streak) saveStreak(parsed.streak);
  if (parsed.reminder) saveReminder(parsed.reminder as never);
  if (parsed.appearance) {
    window.localStorage.setItem("czen.appearance.v1", JSON.stringify(parsed.appearance));
  }

  if (userId && parsed.history?.length) {
    const rows = parsed.history.slice(0, 1000).map((h) => ({
      user_id: userId,
      topic: h.topic,
      headline: h.headline,
      body: h.body,
      tag: h.tag ?? null,
    }));
    const { error } = await supabase.from("seen_facts").insert(rows);
    if (error) throw error;
  }
  return parsed;
}
