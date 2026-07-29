import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, LogOut, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";
import { clearSeenFacts, fetchSeenFacts, fetchUsername } from "@/lib/history";

const usernameToEmail = (u: string) => `${u.trim().toLowerCase()}@curiouszen.app`;

type Props = { userId: string | null; onClose: () => void };

export function AccountPanel({ userId, onClose }: Props) {
  return (
    <div className="surface-glass relative mx-auto w-full max-w-sm rounded-4xl p-6">
      <button
        type="button"
        aria-label="Close account panel"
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
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const handle = username.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,24}$/.test(handle)) {
      toast.error("Username: 3–24 letters, numbers or underscores.");
      return;
    }
    if (password.length < 6) {
      toast.error("Password needs at least 6 characters.");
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
        toast.success(`Welcome, ${handle}.`);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: usernameToEmail(handle),
          password,
        });
        if (error) throw error;
        toast.success("Signed in.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) toast.error("Google sign-in failed.");
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-gold">Account</p>
        <h2 className="mt-1 font-display text-xl">
          {mode === "signup" ? "Pick a username" : "Welcome back"}
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          A username is all you need. Email is optional.
        </p>
      </div>

      <input
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="username"
        autoComplete="username"
        className="w-full rounded-2xl border border-border bg-card/60 px-4 py-3 text-sm outline-none focus:border-primary"
      />
      <input
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        type="password"
        placeholder="passphrase"
        autoComplete={mode === "signup" ? "new-password" : "current-password"}
        className="w-full rounded-2xl border border-border bg-card/60 px-4 py-3 text-sm outline-none focus:border-primary"
      />
      {mode === "signup" && (
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          placeholder="email (optional)"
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
        {mode === "signup" ? "Create account" : "Sign in"}
      </button>

      <button
        type="button"
        onClick={google}
        className="w-full rounded-2xl border border-border px-4 py-3 text-sm transition-colors hover:bg-secondary"
      >
        Continue with Google
      </button>

      <button
        type="button"
        onClick={() => setMode(mode === "signup" ? "signin" : "signup")}
        className="w-full text-center text-xs text-muted-foreground underline-offset-4 hover:underline"
      >
        {mode === "signup" ? "I already have a username" : "Create a new username"}
      </button>
    </form>
  );
}

function SignedIn({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const nameQuery = useQuery({ queryKey: ["username", userId], queryFn: () => fetchUsername(userId) });
  const historyQuery = useQuery({ queryKey: ["seen-facts"], queryFn: () => fetchSeenFacts() });

  const clear = useMutation({
    mutationFn: () => clearSeenFacts(userId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["seen-facts"] });
      toast.success("History cleared.");
    },
    onError: () => toast.error("Couldn't clear history."),
  });

  const history = historyQuery.data ?? [];

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-gold">Signed in</p>
        <h2 className="mt-1 font-display text-xl">{nameQuery.data ?? "…"}</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {history.length} fact{history.length === 1 ? "" : "s"} seen — new batches skip these.
        </p>
      </div>

      <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
        {historyQuery.isLoading && <p className="text-xs text-muted-foreground">Loading history…</p>}
        {!historyQuery.isLoading && !history.length && (
          <p className="text-xs text-muted-foreground">Nothing yet — generate a batch.</p>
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
          Clear history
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
          Sign out
        </button>
      </div>
    </div>
  );
}
