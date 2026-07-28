import { Check, Loader2, RotateCcw, X } from "lucide-react";
import { useEffect, useState } from "react";

import type { QuizQuestion } from "@/lib/facts-store";

type Props = {
  questions: QuizQuestion[];
  loading?: boolean;
  topic: string;
  onRestart: () => void;
};

export function QuizMode({ questions, loading, topic, onRestart }: Props) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setIndex(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  }, [questions]);

  const q = questions[index];

  if (loading) {
    return (
      <div className="surface-glass mx-auto grid min-h-72 w-full max-w-sm place-items-center rounded-4xl p-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Writing your quiz…
        </div>
      </div>
    );
  }

  if (!questions.length) {
    return (
      <div className="surface-glass mx-auto grid min-h-72 w-full max-w-sm place-items-center rounded-4xl p-8 text-center text-sm text-muted-foreground">
        No quiz yet — generate one below.
      </div>
    );
  }

  if (done) {
    return (
      <div className="surface-glass mx-auto w-full max-w-sm rounded-4xl p-8 text-center">
        <p className="text-[11px] uppercase tracking-[0.2em] text-gold">Quiz complete</p>
        <p className="mt-4 font-display text-6xl leading-none">
          {score}
          <span className="text-muted-foreground">/{questions.length}</span>
        </p>
        <p className="mt-3 text-sm text-muted-foreground">
          {score === questions.length
            ? "Flawless. Go nichest next time."
            : score > questions.length / 2
              ? "Solid — a few deep cuts got you."
              : "Plenty left to learn on this one."}
        </p>
        <button
          type="button"
          onClick={onRestart}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <RotateCcw className="size-4" /> New quiz
        </button>
      </div>
    );
  }

  const answered = picked !== null;

  return (
    <div className="surface-glass mx-auto w-full max-w-sm rounded-4xl p-6 sm:p-8">
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
        <span>{topic || "quiz"}</span>
        <span>
          {index + 1}/{questions.length}
        </span>
      </div>

      <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${((index + (answered ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      <h2 className="mt-6 font-display text-2xl leading-snug">{q.question}</h2>

      <div className="mt-5 space-y-2">
        {q.options.map((opt, i) => {
          const correct = i === q.answerIndex;
          const state = !answered
            ? "border-border hover:bg-secondary/60"
            : correct
              ? "border-primary bg-secondary"
              : i === picked
                ? "border-destructive/60 bg-destructive/10"
                : "border-border opacity-50";
          return (
            <button
              key={opt}
              type="button"
              disabled={answered}
              onClick={() => {
                setPicked(i);
                if (correct) setScore((s) => s + 1);
              }}
              className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-3 text-left text-sm transition-colors ${state}`}
            >
              <span>{opt}</span>
              {answered && correct && <Check className="size-4 shrink-0 text-gold" />}
              {answered && !correct && i === picked && <X className="size-4 shrink-0" />}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="animate-rise mt-5">
          <p className="rounded-2xl border border-border bg-card/60 p-4 text-sm leading-relaxed text-muted-foreground">
            {q.explanation}
          </p>
          <button
            type="button"
            onClick={() => {
              if (index + 1 >= questions.length) setDone(true);
              else {
                setIndex(index + 1);
                setPicked(null);
              }
            }}
            className="mt-4 w-full rounded-2xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            {index + 1 >= questions.length ? "See score" : "Next question"}
          </button>
        </div>
      )}
    </div>
  );
}
