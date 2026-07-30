import { useMutation } from "@tanstack/react-query";
import { Bell, BellOff, Download, Flame, Loader2, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { buildBackup, downloadBackup, restoreBackup } from "@/lib/backup";
import {
  DEFAULT_REMINDER,
  loadReminder,
  notificationsSupported,
  requestNotificationPermission,
  saveReminder,
  showNotification,
  type ReminderPrefs,
} from "@/lib/notifications";
import { badgesFor, loadStreak, DEFAULT_STREAK, type StreakState } from "@/lib/streaks";

type Props = { userId: string | null; onClose: () => void };

export function StreakPanel({ userId, onClose }: Props) {
  const [streak, setStreak] = useState<StreakState>(DEFAULT_STREAK);
  const [reminder, setReminder] = useState<ReminderPrefs>(DEFAULT_REMINDER);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setStreak(loadStreak());
    setReminder(loadReminder());
  }, []);

  const badges = badgesFor(streak);
  const earned = badges.filter((b) => b.earned).length;

  const toggleReminder = async () => {
    if (reminder.enabled) {
      const next = { ...reminder, enabled: false };
      setReminder(next);
      saveReminder(next);
      return;
    }
    const perm = await requestNotificationPermission();
    if (perm !== "granted") {
      toast.error("Notifications are blocked in your browser settings.");
      return;
    }
    const next = { ...reminder, enabled: true };
    setReminder(next);
    saveReminder(next);
    void showNotification("CuriousZen", "Daily nudges are on 🌙");
  };

  const setHour = (hour: number) => {
    const next = { ...reminder, hour };
    setReminder(next);
    saveReminder(next);
  };

  const exportMutation = useMutation({
    mutationFn: async () => downloadBackup(await buildBackup(!!userId)),
    onSuccess: () => toast.success("Backup downloaded."),
    onError: () => toast.error("Couldn't build the backup."),
  });

  const importMutation = useMutation({
    mutationFn: async (file: File) => restoreBackup(await file.text(), userId),
    onSuccess: () => {
      toast.success("Restored — reloading.");
      setTimeout(() => window.location.reload(), 700);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Restore failed."),
  });

  return (
    <div className="surface-glass relative mx-auto w-full max-w-sm space-y-6 rounded-4xl p-6">
      <button
        type="button"
        aria-label="Close streaks panel"
        onClick={onClose}
        className="absolute right-4 top-4 grid size-7 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary"
      >
        <X className="size-3.5" />
      </button>

      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-gold">Streak</p>
        <h2 className="mt-1 flex items-center gap-2 font-display text-3xl">
          <Flame className="size-6 text-gold" />
          {streak.streak} day{streak.streak === 1 ? "" : "s"}
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Longest {streak.longest} · {streak.totalDays} days total · {streak.factsRead} facts read
        </p>
      </div>

      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Badges · {earned}/{badges.length}
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {badges.map((b) => (
            <div
              key={b.id}
              className={
                "rounded-2xl border px-3 py-2.5 " +
                (b.earned ? "border-primary bg-secondary" : "border-border opacity-60")
              }
            >
              <p className="text-sm">
                <span className="mr-1.5">{b.emoji}</span>
                {b.label}
              </p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">{b.blurb}</p>
              {!b.earned && (
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.round(b.progress * 100)}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Daily nudge</p>
        {notificationsSupported() ? (
          <div className="mt-3 space-y-2">
            <button
              type="button"
              onClick={toggleReminder}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-border px-4 py-3 text-sm transition-colors hover:bg-secondary"
            >
              {reminder.enabled ? <Bell className="size-4" /> : <BellOff className="size-4" />}
              {reminder.enabled ? "Notifications on" : "Turn on notifications"}
            </button>
            {reminder.enabled && (
              <label className="flex items-center justify-between rounded-2xl border border-border px-4 py-2.5 text-sm">
                <span className="text-muted-foreground">Remind me at</span>
                <select
                  value={reminder.hour}
                  onChange={(e) => setHour(Number(e.target.value))}
                  className="rounded-xl bg-card px-2 py-1 text-sm outline-none"
                >
                  {Array.from({ length: 24 }, (_, h) => (
                    <option key={h} value={h}>
                      {String(h).padStart(2, "0")}:00
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        ) : (
          <p className="mt-2 text-xs text-muted-foreground">
            This browser doesn't support notifications. Install CuriousZen to your home screen for
            reminders.
          </p>
        )}
      </div>

      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Backup</p>
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => exportMutation.mutate()}
            disabled={exportMutation.isPending}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-border px-4 py-3 text-sm transition-colors hover:bg-secondary disabled:opacity-40"
          >
            {exportMutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Download className="size-4" />
            )}
            Export
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={importMutation.isPending}
            className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-border px-4 py-3 text-sm transition-colors hover:bg-secondary disabled:opacity-40"
          >
            {importMutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Upload className="size-4" />
            )}
            Restore
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importMutation.mutate(f);
              e.target.value = "";
            }}
          />
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          Export saves your topic, look, streak, badges and {userId ? "fact history" : "settings"}{" "}
          as a JSON file.
        </p>
      </div>
    </div>
  );
}
