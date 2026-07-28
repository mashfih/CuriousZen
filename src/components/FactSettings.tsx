import { Loader2, Wand2 } from "lucide-react";
import { useState } from "react";

import { NICHE_LABELS, TONES, type Prefs, type Tone } from "@/lib/facts-store";

type Props = {
  value: Prefs;
  onChange: (p: Prefs) => void;
  onSubmit: (p: Prefs) => void;
  loading?: boolean;
  submitLabel?: string;
};

const SUGGESTIONS = [
  "Deep-sea bioluminescence",
  "Medieval bread laws",
  "F1 tyre strategy",
  "Typeface history",
  "Fungal networks",
];

export function FactSettings({ value, onChange, onSubmit, loading, submitLabel }: Props) {
  const [topic, setTopic] = useState(value.topic);

  const commit = (patch: Partial<Prefs>) => onChange({ ...value, topic, ...patch });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const next = { ...value, topic };
        onChange(next);
        onSubmit(next);
      }}
      className="surface-glass mx-auto w-full max-w-sm space-y-7 rounded-4xl p-6 sm:p-8"
    >
      <div>
        <label htmlFor="topic" className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Topic
        </label>
        <input
          id="topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onBlur={() => commit({})}
          placeholder="e.g. Antarctic lichens"
          className="mt-2 w-full rounded-2xl border border-input bg-card/60 px-4 py-3 text-base outline-none transition-shadow placeholder:text-muted-foreground focus:glow-ring"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setTopic(s);
                commit({ topic: s });
              }}
              className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            How niche
          </span>
          <span className="text-sm text-gold">{NICHE_LABELS[value.nicheLevel - 1]}</span>
        </div>
        <input
          type="range"
          min={1}
          max={5}
          step={1}
          value={value.nicheLevel}
          onChange={(e) => commit({ nicheLevel: Number(e.target.value) })}
          aria-label="Niche level"
          className="mt-3 w-full accent-[var(--primary)]"
        />
        <div className="mt-1 flex justify-between text-[10px] uppercase tracking-wider text-muted-foreground">
          <span>Broad</span>
          <span>Nichest</span>
        </div>
      </div>

      <div>
        <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Voice</span>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {TONES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => commit({ tone: t.value as Tone })}
              className={
                "rounded-2xl border p-3 text-left transition-colors " +
                (value.tone === t.value
                  ? "border-primary bg-secondary"
                  : "border-border hover:bg-secondary/60")
              }
            >
              <span className="block text-sm font-medium">{t.label}</span>
              <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">
                {t.blurb}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Facts per day
          </span>
          <span className="text-sm text-gold">{value.count}</span>
        </div>
        <input
          type="range"
          min={1}
          max={12}
          step={1}
          value={value.count}
          onChange={(e) => commit({ count: Number(e.target.value) })}
          aria-label="Facts per day"
          className="mt-3 w-full accent-[var(--primary)]"
        />
      </div>

      <button
        type="submit"
        disabled={loading || !topic.trim()}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
      >
        {loading ? <Loader2 className="size-4 animate-spin" /> : <Wand2 className="size-4" />}
        {loading ? "Curating…" : (submitLabel ?? "Generate today's facts")}
      </button>
    </form>
  );
}
