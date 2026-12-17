import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";

import { TOPIC_CATALOG, searchTopics } from "@/lib/topics";
import { useLocale } from "@/lib/locale";

type Props = {
  value: string;
  onChange: (topic: string) => void;
  onPick?: (topic: string) => void;
};

export function TopicSearch({ value, onChange, onPick }: Props) {
  const { t } = useLocale();
  const [focused, setFocused] = useState(false);
  const results = useMemo(() => searchTopics(value), [value]);
  const showBrowse = !value.trim();

  return (
    <div>
      <label htmlFor="topic" className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
        {t("topic")}
      </label>

      <div className="relative mt-2">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          id="topic"
          value={value}
          autoComplete="off"
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => window.setTimeout(() => setFocused(false), 120)}
          placeholder={t("searchTopics")}
          className="w-full rounded-2xl border border-input bg-card/60 py-3 pl-11 pr-10 text-base outline-none transition-shadow placeholder:text-muted-foreground focus:glow-ring"
        />
        {value && (
          <button
            type="button"
            aria-label="Clear topic"
            onClick={() => onChange("")}
            className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-secondary"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      {focused && results.length > 0 && (
        <ul className="mt-2 max-h-56 overflow-y-auto rounded-2xl border border-border bg-card/90 p-1 backdrop-blur">
          {!value.trim() && (
            <li className="px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              {t("popular")}
            </li>
          )}
          {results.map((t) => (
            <li key={t}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChange(t);
                  onPick?.(t);
                  setFocused(false);
                }}
                className="w-full rounded-xl px-3 py-2 text-left text-sm transition-colors hover:bg-secondary"
              >
                {t}
              </button>
            </li>
          ))}
        </ul>
      )}

      {showBrowse && !focused && (
        <div className="mt-4 space-y-3">
          {TOPIC_CATALOG.slice(0, 3).map((cat) => (
            <div key={cat.label}>
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                {t(`category${TOPIC_CATALOG.indexOf(cat)}`)}
              </p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {cat.topics.slice(0, 4).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      onChange(t);
                      onPick?.(t);
                    }}
                    className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
