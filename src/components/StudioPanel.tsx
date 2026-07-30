import { Moon, X } from "lucide-react";
import { useEffect, useState } from "react";

export const WELCOME_MESSAGE =
  "To the every curious heart out there, this is for you. We see you, we feel you. May Allah SWT Bless you, Ameen.";

const SEEN_KEY = "czen.welcome.seen.v1";

export function StudioPanel({ onClose }: { onClose: () => void }) {
  return (
    <div className="surface-glass relative mx-auto w-full max-w-sm rounded-4xl p-7 text-center">
      <button
        type="button"
        aria-label="Close studio"
        onClick={onClose}
        className="absolute right-4 top-4 grid size-7 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary"
      >
        <X className="size-3.5" />
      </button>
      <Moon className="mx-auto size-6 text-gold" />
      <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
        CuriousZen Studio
      </p>
      <p className="mt-4 font-display text-xl leading-relaxed">{WELCOME_MESSAGE}</p>
    </div>
  );
}

export function WelcomeOverlay() {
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
          Welcome to CuriousZen
        </p>
        <p className="mt-4 font-display text-xl leading-relaxed">{WELCOME_MESSAGE}</p>
        <button
          type="button"
          onClick={dismiss}
          className="mt-7 w-full rounded-2xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          Begin
        </button>
      </div>
    </div>
  );
}
