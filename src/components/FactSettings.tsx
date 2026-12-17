import { Loader2, Wand2 } from "lucide-react";
import { useState } from "react";

import { TopicSearch } from "@/components/TopicSearch";
import { NICHE_LABELS, TONES, type Prefs, type Tone } from "@/lib/facts-store";
import { useLocale } from "@/lib/locale";

type Props = {
  value: Prefs;
  onChange: (p: Prefs) => void;
  onSubmit: (p: Prefs) => void;
  loading?: boolean;
  submitLabel?: string;
};

export function FactSettings({ value, onChange, onSubmit, loading, submitLabel }: Props) {
  const { t } = useLocale();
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
      <TopicSearch
        value={topic}
        onChange={(t) => setTopic(t)}
        onPick={(t) => {
          setTopic(t);
          onChange({ ...value, topic: t });
        }}
      />


      <div>
        <div className="flex items-baseline justify-between">
          <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            {t("niche")}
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
          <span>{t("broad")}</span>
          <span>{t("nichest")}</span>
        </div>
      </div>

      <div>
        <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{t("voice")}</span>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {TONES.map((tone) => (
            <button
              key={tone.value}
              type="button"
              onClick={() => commit({ tone: tone.value as Tone })}
              className={
                "rounded-2xl border p-3 text-left transition-colors " +
                (value.tone === tone.value
                  ? "border-primary bg-secondary"
                  : "border-border hover:bg-secondary/60")
              }
            >
              <span className="block text-sm font-medium">{t(tone.value)}</span>
              <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">
                {t(`${tone.value}Blurb`)}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            {t("factsPerDay")}
          </span>
          <span className="text-sm text-gold">{value.count}</span>
        </div>
        <input
          type="range"
          min={1}
          max={32}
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
        {loading ? t("curating") : (submitLabel ?? t("generateFacts"))}
      </button>
    </form>
  );
}
