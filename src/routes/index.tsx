import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { Brain, Lock, RefreshCw, Settings2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast, Toaster } from "sonner";

import { FactSettings } from "@/components/FactSettings";
import { InstallPrompt, OfflineBanner, useOnline } from "@/components/InstallPrompt";
import { LockScreen } from "@/components/LockScreen";
import { QuizMode } from "@/components/QuizMode";
import { generateFacts, generateQuiz } from "@/lib/facts.functions";
import {
  loadBatch,
  loadPrefs,
  loadQuiz,
  prefsKey,
  savePrefs,
  saveBatch,
  saveQuiz,
  todayKey,
  type Fact,
  type Prefs,
  type QuizQuestion,
} from "@/lib/facts-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lockscreen Facts — daily niche facts and quizzes" },
      {
        name: "description",
        content:
          "Search any topic, dial the niche level from broad to nichest, pick playful, plain, comedic or interactive, then read or quiz yourself — installable and offline-ready.",
      },
      { property: "og:title", content: "Lockscreen Facts — daily niche facts and quizzes" },
      {
        property: "og:description",
        content:
          "Daily facts and quizzes on any topic, tuned from broad to nichest, installable as a lock-screen style app.",
      },
    ],
  }),
  component: Index,
});

const DEFAULT_PREFS: Prefs = { topic: "", nicheLevel: 3, tone: "playful", count: 5 };

type Mode = "facts" | "quiz";

function Index() {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [facts, setFacts] = useState<Fact[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<Mode>("facts");
  const [showSettings, setShowSettings] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const online = useOnline();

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
    const quiz = loadQuiz();
    if (saved && quiz && quiz.date === todayKey() && quiz.prefsKey === prefsKey(saved)) {
      setQuestions(quiz.questions);
    }
    setHydrated(true);
  }, []);

  const runFacts = useServerFn(generateFacts);
  const runQuiz = useServerFn(generateQuiz);

  const factsMutation = useMutation({
    mutationFn: (p: Prefs) =>
      runFacts({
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
    onError: () =>
      toast.error(
        navigator.onLine
          ? "Couldn't fetch facts. Try again in a moment."
          : "You're offline — showing your saved facts.",
      ),
  });

  const quizMutation = useMutation({
    mutationFn: (p: Prefs) =>
      runQuiz({
        data: {
          topic: p.topic.trim(),
          nicheLevel: p.nicheLevel,
          tone: p.tone,
          count: Math.min(p.count, 8),
          facts: facts.map((f) => ({ headline: f.headline, body: f.body })),
        },
      }),
    onSuccess: (res, p) => {
      setQuestions(res.questions);
      savePrefs(p);
      saveQuiz({ date: todayKey(), prefsKey: prefsKey(p), questions: res.questions });
    },
    onError: () =>
      toast.error(
        navigator.onLine
          ? "Couldn't build the quiz. Try again in a moment."
          : "You're offline — showing your saved quiz.",
      ),
  });

  const generate = (p: Prefs = prefs) => {
    if (!p.topic.trim()) return;
    if (!online) {
      toast.error("You're offline — reconnect to generate a new batch.");
      return;
    }
    savePrefs(p);
    if (mode === "quiz") quizMutation.mutate(p);
    else factsMutation.mutate(p);
  };

  const pending = mode === "quiz" ? quizMutation.isPending : factsMutation.isPending;
  const hasContent = mode === "quiz" ? questions.length > 0 : facts.length > 0;

  return (
    <main className="min-h-screen px-4 py-10 sm:py-16">
      <Toaster theme="dark" position="top-center" />

      <header className="mx-auto max-w-sm text-center">
        <h1 className="font-display text-4xl leading-tight sm:text-5xl">Lockscreen Facts</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          One topic, dialled from broad to nichest, in the voice you like — read it, or take the
          quiz.
        </p>
      </header>

      <OfflineBanner />

      <div className="mx-auto mt-6 flex w-full max-w-sm rounded-2xl border border-border p-1">
        {(
          [
            { value: "facts", label: "Facts", icon: Lock },
            { value: "quiz", label: "Quiz", icon: Brain },
          ] as const
        ).map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            onClick={() => setMode(value)}
            className={
              "flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm transition-colors " +
              (mode === value ? "bg-secondary text-foreground" : "text-muted-foreground")
            }
          >
            <Icon className="size-4" />
            {label}
          </button>
        ))}
      </div>

      <section className="mt-6 space-y-6">
        {mode === "facts" ? (
          <LockScreen
            facts={facts}
            index={index}
            onIndexChange={setIndex}
            loading={factsMutation.isPending}
            topic={prefs.topic}
          />
        ) : (
          <QuizMode
            questions={questions}
            loading={quizMutation.isPending}
            topic={prefs.topic}
            onRestart={() => generate()}
          />
        )}

        {hydrated && !showSettings && (
          <div className="mx-auto flex w-full max-w-sm gap-2">
            <button
              type="button"
              onClick={() => generate()}
              disabled={pending}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              <RefreshCw className={"size-4 " + (pending ? "animate-spin" : "")} />
              {mode === "quiz"
                ? hasContent
                  ? "New quiz"
                  : "Build today's quiz"
                : hasContent
                  ? "New batch"
                  : "Generate today's facts"}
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
            onSubmit={(p) => generate(p)}
            loading={pending}
            submitLabel={
              mode === "quiz" ? "Build quiz" : facts.length ? "Apply & regenerate" : undefined
            }
          />
        )}
      </section>

      <InstallPrompt />

      <footer className="mx-auto mt-12 max-w-sm text-center text-xs text-muted-foreground">
        Your topic, voice and daily count are saved on this device and stay readable offline.
      </footer>
    </main>
  );
}
