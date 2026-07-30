import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

import type { Fact } from "@/lib/facts-store";

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="text-center">
      <p className="font-display text-7xl leading-none tracking-tight sm:text-8xl">
        {now
          ? now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })
          : "--:--"}
      </p>
      <p className="mt-2 text-sm font-light text-muted-foreground">
        {now
          ? now.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" })
          : "\u00a0"}
      </p>
    </div>
  );
}

type Props = {
  facts: Fact[];
  index: number;
  onIndexChange: (i: number) => void;
  loading?: boolean;
  topic: string;
};

export function LockScreen({ facts, index, onIndexChange, loading, topic }: Props) {
  const fact = facts[index];

  return (
    <div className="surface-glass mx-auto w-full max-w-sm overflow-hidden rounded-4xl p-6 pb-5 sm:p-8">
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
        <span>{topic || "your topic"}</span>
        <span>
          {facts.length ? `${index + 1}/${facts.length}` : loading ? "loading" : "0/0"}
        </span>
      </div>

      <div className="pt-10 pb-8">
        <Clock />
      </div>

      <div className="min-h-52 rounded-3xl border border-border bg-card/60 p-5">
        {loading ? (
          <div className="space-y-3">
            <div className="h-3 w-24 animate-pulse rounded-full bg-muted" />
            <div className="h-5 w-4/5 animate-pulse rounded-full bg-muted" />
            <div className="h-4 w-full animate-pulse rounded-full bg-muted" />
            <div className="h-4 w-2/3 animate-pulse rounded-full bg-muted" />
          </div>
        ) : fact ? (
          <div key={index} className="animate-rise">
            <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-gold">
              <Sparkles className="size-3" /> {fact.tag}
            </p>
            <h2 className="mt-3 font-display text-2xl leading-snug">{fact.headline}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{fact.body}</p>
          </div>
        ) : (
          <p className="pt-14 text-center text-sm text-muted-foreground">
            No facts yet — set your topic below.
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          aria-label="Previous fact"
          disabled={index <= 0}
          onClick={() => onIndexChange(index - 1)}
          className="grid size-10 shrink-0 place-items-center rounded-full border border-border transition-colors hover:bg-secondary disabled:opacity-30"
        >
          <ChevronLeft className="size-4" />
        </button>

        <div className="min-w-0 flex-1">
          {facts.length > 10 ? (
            <div className="flex items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${((index + 1) / facts.length) * 100}%` }}
                />
              </div>
              <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                {index + 1}/{facts.length}
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-1.5">
              {facts.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Fact ${i + 1}`}
                  onClick={() => onIndexChange(i)}
                  className={
                    i === index
                      ? "h-1.5 w-6 rounded-full bg-primary transition-all"
                      : "h-1.5 w-1.5 rounded-full bg-muted transition-all"
                  }
                />
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          aria-label="Next fact"
          disabled={index >= facts.length - 1}
          onClick={() => onIndexChange(index + 1)}
          className="grid size-10 shrink-0 place-items-center rounded-full border border-border transition-colors hover:bg-secondary disabled:opacity-30"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>

    </div>
  );
}
