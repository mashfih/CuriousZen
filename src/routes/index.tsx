import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { RefreshCw, Settings2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast, Toaster } from "sonner";

import { FactSettings } from "@/components/FactSettings";
import { LockScreen } from "@/components/LockScreen";
import { generateFacts } from "@/lib/facts.functions";
import {
  loadBatch,
  loadPrefs,
  prefsKey,
  savePrefs,
  saveBatch,
  todayKey,
  type Fact,
  type Prefs,
} from "@/lib/facts-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lockscreen Facts — daily niche facts, your voice" },
      {
        name: "description",
        content:
          "Pick any topic, dial the niche level from broad to nichest, choose playful, plain, comedic or interactive, and get your daily facts on a lock screen.",
      },
      { property: "og:title", content: "Lockscreen Facts — daily niche facts, your voice" },
      {
        property: "og:description",
        content:
          "Daily facts on any topic, tuned from broad to nichest and delivered in the voice you pick.",
      },
    ],
  }),
  component: Index,
});

const DEFAULT_PREFS: Prefs = { topic: "", nicheLevel: 3, tone: "playful", count: 5 };

function Index() {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [facts, setFacts] = useState<Fact[]>([]);
  const [index, setIndex] = useState(0);
  const [showSettings, setShowSettings] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = loadPrefs();
    if (saved) setPrefs(saved);
    const batch = loadBatch();
    if (saved && batch && batch.date === todayKey() && batch.prefsKey === prefsKey(saved)) {
      setFacts(batch.facts);
      setShowSettings(false);
    } else if (saved) {
      setShowSettings(false);
    }
    setHydrated(true);
  }, []);

  const generate = useServerFn(generateFacts);

  const mutation = useMutation({
    mutationFn: (p: Prefs) =>
      generate({
        data: {
          topic: p.topic.trim(),
          nicheLevel: p.nicheLevel,
          tone: p.tone,
          count: p.count,
          avoid: facts.map((f) => f.headline),
        },
      }),
    onSuccess: (res, p) => {
      setFacts(res.facts);
      setIndex(0);
      setShowSettings(false);
      savePrefs(p);
      saveBatch({ date: todayKey(), prefsKey: prefsKey(p), facts: res.facts });
    },
    onError: () => toast.error("Couldn't fetch facts. Try again in a moment."),
  });

  const run = (p: Prefs = prefs) => {
    if (!p.topic.trim()) return;
    savePrefs(p);
    mutation.mutate(p);
  };

  return (
    <main className="min-h-screen px-4 py-10 sm:py-16">
      <Toaster theme="dark" position="top-center" />

      <header className="mx-auto max-w-sm text-center">
        <h1 className="font-display text-4xl leading-tight sm:text-5xl">Lockscreen Facts</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          One topic, dialled from broad to nichest, in the voice you like — served up like a
          lock-screen glance.
        </p>
      </header>

      <section className="mt-10 space-y-6">
        <LockScreen
          facts={facts}
          index={index}
          onIndexChange={setIndex}
          loading={mutation.isPending}
          topic={prefs.topic}
        />

        {hydrated && !showSettings && (
          <div className="mx-auto flex w-full max-w-sm gap-2">
            <button
              type="button"
              onClick={() => run()}
              disabled={mutation.isPending}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              <RefreshCw className={"size-4 " + (mutation.isPending ? "animate-spin" : "")} />
              {facts.length ? "New batch" : "Generate today's facts"}
            </button>
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="flex items-center justify-center gap-2 rounded-2xl border border-border px-4 py-3 text-sm transition-colors hover:bg-secondary"
            >
              <Settings2 className="size-4" />
              Tune
            </button>
          </div>
        )}

        {showSettings && (
          <FactSettings
            value={prefs}
            onChange={setPrefs}
            onSubmit={(p) => run(p)}
            loading={mutation.isPending}
            submitLabel={facts.length ? "Apply & regenerate" : undefined}
          />
        )}
      </section>

      <footer className="mx-auto mt-12 max-w-sm text-center text-xs text-muted-foreground">
        Your topic, voice and daily count are saved on this device.
      </footer>
    </main>
  );
}
