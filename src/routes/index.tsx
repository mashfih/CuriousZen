import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Brain, Flame, Lock, Palette, RefreshCw, Settings2, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { toast, Toaster } from "sonner";

import { AccountPanel } from "@/components/AccountPanel";
import { AppearancePicker } from "@/components/AppearancePicker";
import { FactSettings } from "@/components/FactSettings";
import { InstallPrompt, OfflineBanner, useOnline } from "@/components/InstallPrompt";
import { LockScreen } from "@/components/LockScreen";
import { QuizMode } from "@/components/QuizMode";
import { StreakPanel } from "@/components/StreakPanel";
import { StudioPanel, WelcomeOverlay } from "@/components/StudioPanel";
import { useSession } from "@/hooks/use-session";
import {
  applyAppearance,
  loadAppearance,
  DEFAULT_APPEARANCE,
  type Appearance,
} from "@/lib/appearance";
import { generateFacts, generateQuiz } from "@/lib/facts.functions";
import { fetchSeenFacts, recordSeenFacts } from "@/lib/history";
import { loadReminder, maybeFireDailyReminder } from "@/lib/notifications";
import { addFactsRead, addQuizTaken, registerVisit } from "@/lib/streaks";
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

const DESCRIPTION =
  "Pick a topic, dial the niche level from broad to nichest, choose your voice, theme and font, then read or quiz yourself — up to 32 facts a day, saved to your history.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CuriousZen — Niche facts for your home screen" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "CuriousZen — Niche facts for your home screen" },
      { property: "og:description", content: DESCRIPTION },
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
  const [showAppearance, setShowAppearance] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [showStreaks, setShowStreaks] = useState(false);
  const [showStudio, setShowStudio] = useState(false);
  const [appearance, setAppearance] = useState<Appearance>(DEFAULT_APPEARANCE);
  const [hydrated, setHydrated] = useState(false);
  const online = useOnline();
  const { user } = useSession();
  const qc = useQueryClient();

  useEffect(() => {
    const a = loadAppearance();
    setAppearance(a);
    applyAppearance(a);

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
    registerVisit();
    maybeFireDailyReminder(loadReminder());
    setHydrated(true);
  }, []);

  const changeAppearance = (a: Appearance) => {
    setAppearance(a);
    applyAppearance(a);
  };

  const seenQuery = useQuery({
    queryKey: ["seen-facts"],
    queryFn: () => fetchSeenFacts(),
    enabled: !!user,
  });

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
          avoid: [
            ...facts.map((f) => f.headline),
            ...(seenQuery.data ?? []).slice(0, 120).map((f) => f.headline),
          ],
        },
      }),
    onSuccess: async (res, p) => {
      setFacts(res.facts);
      setIndex(0);
      addFactsRead(res.facts.length);
      setShowSettings(false);
      savePrefs(p);
      saveBatch({ date: todayKey(), prefsKey: prefsKey(p), facts: res.facts });
      if (user) {
        try {
          await recordSeenFacts(user.id, p.topic.trim(), res.facts);
          qc.invalidateQueries({ queryKey: ["seen-facts"] });
        } catch {
          /* history is best-effort */
        }
      }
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
      addQuizTaken();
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
      <Toaster position="top-center" />
      <WelcomeOverlay />

      <header className="mx-auto max-w-sm text-center">
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            aria-label="Themes and fonts"
            onClick={() => {
              setShowAppearance((v) => !v);
              setShowAccount(false);
              setShowStreaks(false);
              setShowStudio(false);
            }}
            className="grid size-9 place-items-center rounded-full border border-border transition-colors hover:bg-secondary"
          >
            <Palette className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Streaks and badges"
            onClick={() => {
              setShowStreaks((v) => !v);
              setShowAppearance(false);
              setShowAccount(false);
              setShowStudio(false);
            }}
            className="grid size-9 place-items-center rounded-full border border-border transition-colors hover:bg-secondary"
          >
            <Flame className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Account and history"
            onClick={() => {
              setShowAccount((v) => !v);
              setShowAppearance(false);
              setShowStreaks(false);
              setShowStudio(false);
            }}
            className="grid size-9 place-items-center rounded-full border border-border transition-colors hover:bg-secondary"
          >
            <UserRound className="size-4" />
          </button>
        </div>
        <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">CuriousZen</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          One topic, dialled from broad to nichest, in the voice you like — read it, or take the
          quiz.
        </p>
      </header>

      <OfflineBanner />

      {showAppearance && (
        <div className="mt-6">
          <AppearancePicker value={appearance} onChange={changeAppearance} />
        </div>
      )}

      {showStreaks && (
        <div className="mt-6">
          <StreakPanel userId={user?.id ?? null} onClose={() => setShowStreaks(false)} />
        </div>
      )}

      {showStudio && (
        <div className="mt-6">
          <StudioPanel onClose={() => setShowStudio(false)} />
        </div>
      )}

      {showAccount && (
        <div className="mt-6">
          <AccountPanel userId={user?.id ?? null} onClose={() => setShowAccount(false)} />
        </div>
      )}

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

      <footer className="mx-auto mt-12 max-w-sm space-y-3 text-center text-xs text-muted-foreground">
        <button
          type="button"
          onClick={() => {
            setShowStudio((v) => !v);
            setShowAppearance(false);
            setShowAccount(false);
            setShowStreaks(false);
          }}
          className="underline-offset-4 hover:underline"
        >
          A note from the studio
        </button>
        {user
          ? "Your history syncs to your account — clear it any time from the account panel."
          : "Your topic, voice and look are saved on this device. Add a username to keep your fact history."}
      </footer>
    </main>
  );
}
