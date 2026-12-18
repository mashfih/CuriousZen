import { Flame, Moon, Palette, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";

import { AccountPanel } from "@/components/AccountPanel";
import { AppearancePicker } from "@/components/AppearancePicker";
import { StreakPanel } from "@/components/StreakPanel";
import type { Appearance } from "@/lib/appearance";
import { useLocale } from "@/lib/locale";

export const WELCOME_MESSAGE =
  "To the every curious heart out there, this is for you. We see you, we feel you. May Allah SWT Bless you, Ameen.";

const SEEN_KEY = "czen.welcome.seen.v1";

export type StudioTab = "account" | "appearance" | "streaks" | "note";

export const STUDIO_TABS = [
  { value: "account", label: "Account", icon: UserRound },
  { value: "appearance", label: "Look", icon: Palette },
  { value: "streaks", label: "Streaks", icon: Flame },
  { value: "note", label: "Studio", icon: Moon },
] as const;

type Props = {
  userId: string | null;
  tab: StudioTab;
  onTabChange: (tab: StudioTab) => void;
  appearance: Appearance;
  onAppearanceChange: (a: Appearance) => void;
  onClose: () => void;
};

export function StudioPanel({
  userId,
  tab,
  onTabChange,
  appearance,
  onAppearanceChange,
  onClose,
}: Props) {
  const { t } = useLocale();
  const tabLabels: Record<StudioTab, string> = {
    account: t("account"),
    appearance: t("look"),
    streaks: t("streaks"),
    note: t("studio"),
  };

  return (
    <div className="mx-auto w-full max-w-sm space-y-3">
      <div className="surface-glass relative rounded-4xl p-3">
        <div className="flex items-center justify-between px-2 pb-2 pt-1">
          <p className="text-[11px] uppercase tracking-[0.2em] text-gold">{t("studio")}</p>
          <button
            type="button"
            aria-label={t("closeStudio")}
            onClick={onClose}
            className="grid size-7 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary"
          >
            <X className="size-3.5" />
          </button>
        </div>
        <div className="flex gap-1">
          {STUDIO_TABS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              onClick={() => onTabChange(value)}
              className={
                "flex flex-1 flex-col items-center gap-1 rounded-2xl py-2 text-[11px] transition-colors " +
                (tab === value ? "bg-secondary text-foreground" : "text-muted-foreground")
              }
            >
              <Icon className="size-4" />
              {tabLabels[value] || label}
            </button>
          ))}
        </div>
      </div>

      {tab === "account" && <AccountPanel userId={userId} onClose={onClose} />}
      {tab === "appearance" && (
        <AppearancePicker value={appearance} onChange={onAppearanceChange} />
      )}
      {tab === "streaks" && <StreakPanel userId={userId} onClose={onClose} />}
      {tab === "note" && <StudioNote onClose={onClose} />}
    </div>
  );
}

export function StudioNote({ onClose }: { onClose: () => void }) {
  const { t } = useLocale();
  return (
    <div className="surface-glass relative mx-auto w-full max-w-sm rounded-4xl p-7 text-center">
      <button
        type="button"
        aria-label={t("closeNote")}
        onClick={onClose}
        className="absolute right-4 top-4 grid size-7 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary"
      >
        <X className="size-3.5" />
      </button>
      <Moon className="mx-auto size-6 text-gold" />
      <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
        CuriousZen {t("studio")}
      </p>
      <p className="mt-4 font-display text-xl leading-relaxed">{t("studioWelcomeMessage")}</p>
    </div>
  );
}

export function WelcomeOverlay() {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(SEEN_KEY)) setOpen(true);
    } catch {
      /* ignore */
    }
  }, []);

  const dismiss = () => {
    try {
      window.localStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* ignore */
    }
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-background/80 px-4 backdrop-blur-sm">
      <div className="surface-glass animate-rise w-full max-w-sm rounded-4xl p-8 text-center">
        <Moon className="mx-auto size-7 text-gold" />
        <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          {t("welcome")}
        </p>
        <p className="mt-4 font-display text-xl leading-relaxed">{t("studioWelcomeMessage")}</p>
        <button
          type="button"
          onClick={dismiss}
          className="mt-7 w-full rounded-2xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          {t("begin")}
        </button>
      </div>
    </div>
  );
}
