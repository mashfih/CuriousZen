import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, LogOut, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";
import { clearSeenFacts, fetchSeenFacts, fetchUsername } from "@/lib/history";
import { useLocale } from "@/lib/locale";

const usernameToEmail = (u: string) => `${u.trim().toLowerCase()}@curiouszen.app`;

type Props = { userId: string | null; onClose: () => void };

export function AccountPanel({ userId, onClose }: Props) {
  const { t } = useLocale();
  return (
    <div className="surface-glass relative mx-auto w-full max-w-sm rounded-4xl p-6">
      <button
        type="button"
        aria-label={t("closeAccount")}
        onClick={onClose}
        className="absolute right-4 top-4 grid size-7 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary"
      >
        <X className="size-3.5" />
      </button>
      {userId ? <SignedIn userId={userId} /> : <SignedOut />}
    </div>
  );
}

function SignedOut() {
  const { t } = useLocale();
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const handle = username.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,24}$/.test(handle)) {
      toast.error(t("usernameInvalid"));
      return;
    }
    if (password.length < 6) {
      toast.error(t("passwordShort"));
      return;
    }
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email: usernameToEmail(handle),
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { username: handle, contact_email: email.trim() || null },
          },
        });
        if (error) throw error;
        if (email.trim()) {
          const { data: sess } = await supabase.auth.getUser();
          if (sess.user)
            await supabase
              .from("profiles")
              .update({ email: email.trim() })
              .eq("id", sess.user.id);
        }
        toast.success(`${t("accountWelcome")}, ${handle}.`);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: usernameToEmail(handle),
          password,
        });
        if (error) throw error;
        toast.success(t("signedInToast"));
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("accountError"));
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) toast.error(t("googleFailed"));
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-gold">{t("account")}</p>
        <h2 className="mt-1 font-display text-xl">
          {mode === "signup" ? t("pickUsername") : t("welcomeBack")}
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {t("usernameNote")}
        </p>
      </div>

      <input
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder={t("username")}
        autoComplete="username"
        className="w-full rounded-2xl border border-border bg-card/60 px-4 py-3 text-sm outline-none focus:border-primary"
      />
      <input
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        type="password"
        placeholder={t("passphrase")}
        autoComplete={mode === "signup" ? "new-password" : "current-password"}
        className="w-full rounded-2xl border border-border bg-card/60 px-4 py-3 text-sm outline-none focus:border-primary"
      />
      {mode === "signup" && (
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          placeholder={t("emailOptional")}
          autoComplete="email"
          className="w-full rounded-2xl border border-border bg-card/60 px-4 py-3 text-sm outline-none focus:border-primary"
        />
      )}

      <button
        type="submit"
        disabled={busy}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
      >
        {busy && <Loader2 className="size-4 animate-spin" />}
        {mode === "signup" ? t("createAccount") : t("signIn")}
      </button>

      <button
        type="button"
        onClick={google}
        className="w-full rounded-2xl border border-border px-4 py-3 text-sm transition-colors hover:bg-secondary"
      >
        {t("continueGoogle")}
      </button>

      <button
        type="button"
        onClick={() => setMode(mode === "signup" ? "signin" : "signup")}
        className="w-full text-center text-xs text-muted-foreground underline-offset-4 hover:underline"
      >
        {mode === "signup" ? t("alreadyUsername") : t("createUsername")}
      </button>
    </form>
  );
}

function SignedIn({ userId }: { userId: string }) {
  const { t } = useLocale();
  const qc = useQueryClient();
  const nameQuery = useQuery({ queryKey: ["username", userId], queryFn: () => fetchUsername(userId) });
  const historyQuery = useQuery({ queryKey: ["seen-facts"], queryFn: () => fetchSeenFacts() });

  const clear = useMutation({
    mutationFn: () => clearSeenFacts(userId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["seen-facts"] });
      toast.success(t("historyCleared"));
    },
    onError: () => toast.error(t("clearHistoryFailed")),
  });

  const history = historyQuery.data ?? [];

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-gold">{t("signedIn")}</p>
        <h2 className="mt-1 font-display text-xl">{nameQuery.data ?? "…"}</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {history.length} {t("historyCount")}
        </p>
      </div>

      <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
        {historyQuery.isLoading && <p className="text-xs text-muted-foreground">{t("loadingHistory")}</p>}
        {!historyQuery.isLoading && !history.length && (
          <p className="text-xs text-muted-foreground">{t("nothingYet")}</p>
        )}
        {history.map((f) => (
          <div key={f.id} className="rounded-2xl border border-border bg-card/50 px-3 py-2.5">
            <p className="text-sm leading-snug">{f.headline}</p>
            <p className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
              {f.topic}
            </p>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => clear.mutate()}
          disabled={clear.isPending || !history.length}
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-border px-4 py-3 text-sm transition-colors hover:bg-secondary disabled:opacity-40"
        >
          <Trash2 className="size-4" />
          {t("clearHistory")}
        </button>
        <button
          type="button"
          onClick={async () => {
            await qc.cancelQueries();
            qc.clear();
            await supabase.auth.signOut();
          }}
          className="flex items-center justify-center gap-2 rounded-2xl border border-border px-4 py-3 text-sm transition-colors hover:bg-secondary"
        >
          <LogOut className="size-4" />
          {t("signOut")}
        </button>
      </div>
    </div>
  );
}
