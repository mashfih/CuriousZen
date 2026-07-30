import { Palette, Type, Sun, Moon } from "lucide-react";

import { FONTS, THEMES, type Appearance } from "@/lib/appearance";

type Props = {
  value: Appearance;
  onChange: (a: Appearance) => void;
};

export function AppearancePicker({ value, onChange }: Props) {
  return (
    <div className="surface-glass mx-auto w-full max-w-sm space-y-6 rounded-4xl p-6">
      <div>
        <span className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
          <Sun className="size-3.5" /> Mode
        </span>
        <div className="mt-3 flex rounded-2xl border border-border p-1">
          {(
            [
              { id: "dark", label: "Dark", icon: Moon },
              { id: "light", label: "Light", icon: Sun },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onChange({ ...value, mode: id })}
              className={
                "flex flex-1 items-center justify-center gap-2 rounded-xl py-2 text-sm transition-colors " +
                (value.mode === id ? "bg-secondary text-foreground" : "text-muted-foreground")
              }
            >
              <Icon className="size-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
          <Palette className="size-3.5" /> Theme
        </span>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onChange({ ...value, theme: t.id })}
              className={
                "rounded-2xl border p-2.5 text-left transition-colors " +
                (value.theme === t.id
                  ? "border-primary bg-secondary"
                  : "border-border hover:bg-secondary/60")
              }
            >
              <span className="flex gap-1">
                {t.swatch.map((c) => (
                  <span
                    key={c}
                    className="size-3.5 rounded-full border border-border"
                    style={{ backgroundColor: c }}
                  />
                ))}
              </span>
              <span className="mt-2 block text-[11px]">{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
          <Type className="size-3.5" /> Font
        </span>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {FONTS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => onChange({ ...value, font: f.id })}
              className={
                "rounded-2xl border px-3 py-2.5 text-left transition-colors " +
                (value.font === f.id
                  ? "border-primary bg-secondary"
                  : "border-border hover:bg-secondary/60")
              }
            >
              <span className="block text-sm">{f.label}</span>
              <span className="mt-0.5 block text-[11px] text-muted-foreground">{f.preview}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
