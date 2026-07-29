import { Download, Share, Plus, X, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";

import { registerServiceWorker } from "@/lib/pwa";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "lsf.install.dismissed.v1";

export function useOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return online;
}

export function OfflineBanner() {
  const online = useOnline();
  if (online) return null;
  return (
    <div className="mx-auto mt-4 flex w-full max-w-sm items-center gap-2 rounded-2xl border border-border bg-card/70 px-4 py-3 text-xs text-muted-foreground">
      <WifiOff className="size-4 shrink-0 text-gold" />
      You're offline — showing today's saved facts and quiz. New batches resume when you reconnect.
    </div>
  );
}

export function InstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const [iosHint, setIosHint] = useState(false);

  useEffect(() => {
    void registerServiceWorker();

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      // iOS Safari
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setInstalled(standalone);
    setDismissed(window.localStorage.getItem(DISMISS_KEY) === "1");

    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua) && !/CriOS|FxiOS/.test(ua);
    setIosHint(isIos && !standalone);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed || dismissed || (!deferred && !iosHint)) return null;

  const close = () => {
    window.localStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
  };

  return (
    <div className="surface-glass relative mx-auto mt-6 w-full max-w-sm rounded-4xl p-5">
      <button
        type="button"
        aria-label="Dismiss install prompt"
        onClick={close}
        className="absolute right-4 top-4 grid size-7 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary"
      >
        <X className="size-3.5" />
      </button>

      <p className="text-[11px] uppercase tracking-[0.2em] text-gold">Pin it</p>
      <h2 className="mt-2 font-display text-xl leading-snug">
        Add CuriousZen to your home screen
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        It opens full-screen like a widget from your home screen — and on iOS you can add it to your Lock Screen too. Keeps your topic and still shows today's facts offline.
      </p>

      {deferred ? (
        <button
          type="button"
          onClick={async () => {
            await deferred.prompt();
            await deferred.userChoice;
            setDeferred(null);
          }}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Download className="size-4" />
          Install app
        </button>
      ) : (
        <p className="mt-4 flex flex-wrap items-center gap-1.5 rounded-2xl border border-border bg-card/60 px-4 py-3 text-xs text-muted-foreground">
          Tap <Share className="size-3.5 text-foreground" /> Share, then
          <Plus className="size-3.5 text-foreground" /> Add to Home Screen.
        </p>
      )}
    </div>
  );
}
