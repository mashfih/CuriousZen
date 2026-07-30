export type ThemeId = "midnight" | "aurora" | "sakura" | "forest" | "sunset" | "paper";
export type FontId = "serif" | "geometric" | "mono" | "editorial" | "rounded";
export type ModeId = "dark" | "light";

export const THEMES: { id: ThemeId; label: string; swatch: string[] }[] = [
  { id: "midnight", label: "Midnight", swatch: ["#141a2e", "#f2c46d", "#5fb3c9"] },
  { id: "aurora", label: "Aurora", swatch: ["#0d1b1e", "#6ef0c0", "#7aa2ff"] },
  { id: "sakura", label: "Sakura", swatch: ["#241521", "#f7a8c4", "#e8d5a3"] },
  { id: "forest", label: "Forest", swatch: ["#101a12", "#9ed36a", "#d9b382"] },
  { id: "sunset", label: "Sunset", swatch: ["#241118", "#ff9166", "#ffd166"] },
  { id: "paper", label: "Paper", swatch: ["#f6f2e9", "#1c1a17", "#b07d3b"] },
];

export const FONTS: { id: FontId; label: string; preview: string }[] = [
  { id: "serif", label: "Serif", preview: "Instrument Serif" },
  { id: "geometric", label: "Geometric", preview: "Outfit" },
  { id: "mono", label: "Mono", preview: "JetBrains Mono" },
  { id: "editorial", label: "Editorial", preview: "Lora" },
  { id: "rounded", label: "Rounded", preview: "Space Grotesk" },
];

export type Appearance = { theme: ThemeId; font: FontId; mode: ModeId };

const KEY = "czen.appearance.v1";

export const DEFAULT_APPEARANCE: Appearance = { theme: "midnight", font: "serif", mode: "dark" };

export function loadAppearance(): Appearance {
  if (typeof window === "undefined") return DEFAULT_APPEARANCE;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_APPEARANCE;
    return { ...DEFAULT_APPEARANCE, ...(JSON.parse(raw) as Partial<Appearance>) };
  } catch {
    return DEFAULT_APPEARANCE;
  }
}

export function applyAppearance(a: Appearance) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = a.theme;
  document.documentElement.dataset.font = a.font;
  document.documentElement.dataset.mode = a.mode;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(a));
  } catch {
    /* ignore */
  }
}
