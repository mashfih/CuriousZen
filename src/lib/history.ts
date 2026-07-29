import { supabase } from "@/integrations/supabase/client";
import type { Fact } from "@/lib/facts-store";

export type SeenFact = {
  id: string;
  topic: string;
  headline: string;
  body: string;
  tag: string | null;
  seen_at: string;
};

export async function fetchSeenFacts(limit = 200): Promise<SeenFact[]> {
  const { data, error } = await supabase
    .from("seen_facts")
    .select("id, topic, headline, body, tag, seen_at")
    .order("seen_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function recordSeenFacts(userId: string, topic: string, facts: Fact[]) {
  if (!facts.length) return;
  const { error } = await supabase.from("seen_facts").insert(
    facts.map((f) => ({
      user_id: userId,
      topic,
      headline: f.headline,
      body: f.body,
      tag: f.tag ?? null,
    })),
  );
  if (error) throw error;
}


export async function clearSeenFacts(userId: string) {
  const { error } = await supabase.from("seen_facts").delete().eq("user_id", userId);
  if (error) throw error;
}

export async function fetchUsername(userId: string): Promise<string | null> {
  const { data } = await supabase.from("profiles").select("username").eq("id", userId).maybeSingle();
  return data?.username ?? null;
}
