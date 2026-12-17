import { generateText } from "ai";
import { z } from "zod";

import { createLovableAiGatewayProvider } from "./ai-gateway.server";

export type Fact = { headline: string; body: string; tag: string };
export type QuizQuestion = {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
};

const FactsSchema = z.object({
  facts: z.array(
    z.object({
      headline: z.string(),
      body: z.string(),
      tag: z.string(),
    }),
  ),
});

const QuizSchema = z.object({
  questions: z.array(
    z.object({
      question: z.string(),
      options: z.array(z.string()).min(2).max(4),
      answerIndex: z.number().min(0).max(3),
      explanation: z.string(),
    }),
  ),
});

const NICHE_HINT: Record<number, string> = {
  1: "broad, general-audience angle on the topic",
  2: "slightly specific sub-area a casual enthusiast would know",
  3: "genuinely specific sub-sub-topic a hobbyist would recognise",
  4: "deep-cut niche detail known mostly to dedicated fans or practitioners",
  5: "nichest of the niche: obscure, hyper-specific trivia even experts rarely bring up",
};

const TONE_HINT: Record<string, string> = {
  playful: "light, warm and a little whimsical, with vivid imagery",
  plain: "clear, neutral and factual with zero embellishment",
  comedic: "genuinely funny, dry or absurd punchline energy — still true",
  interactive:
    "addressed to the reader with a question or tiny challenge that makes them think before the reveal",
};

function extractJson<T>(text: string, schema: z.ZodType<T>): T | null {
  const cleaned = text
    .replace(/```json/gi, "```")
    .split("```")
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  for (const candidate of [text, ...cleaned]) {
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start === -1 || end <= start) continue;
    try {
      const parsed = schema.safeParse(JSON.parse(candidate.slice(start, end + 1)));
      if (parsed.success) return parsed.data;
    } catch {
      /* try next candidate */
    }
  }
  return null;
}

function gateway() {
  const key = process.env.LOVABLE_API_KEY;
  if (!key) throw new Error("Missing LOVABLE_API_KEY");
  return createLovableAiGatewayProvider(key);
}

function friendlyAiError(error: unknown): Error {
  const status = (error as { statusCode?: number; status?: number })?.statusCode ??
    (error as { status?: number })?.status;
  const raw = error instanceof Error ? error.message : String(error);
  if (status === 402 || /not enough credits|payment_required/i.test(raw)) {
    return new Error(
      "AI credits for this workspace have run out. Add credits in workspace billing settings to keep generating.",
    );
  }
  if (status === 429 || /rate limit/i.test(raw)) {
    return new Error("Too many requests right now — wait a moment and try again.");
  }
  return new Error(raw || "The AI service could not be reached.");
}


export async function generateFactsCore(data: {
  topic: string;
  nicheLevel: number;
  tone: string;
  count: number;
  language?: "en" | "bn" | "ar";
  avoid?: string[];
}) {
  const languageName = data.language === "bn" ? "Bangla" : data.language === "ar" ? "Arabic" : "English";
  const prompt = [
    `Write every fact in ${languageName}.`,
    `Topic: ${data.topic}`,
    `Specificity: ${NICHE_HINT[data.nicheLevel]}`,
    `Voice: ${TONE_HINT[data.tone]}`,
    `Produce exactly ${data.count} true facts.`,
    "Order matters: return the facts as a connected sequence. Prefer facts that are inter-related — each one should build on, answer, or naturally follow from the previous fact (same thread, place, person, mechanism or timeline).",
    "If the topic genuinely cannot support one connected thread, still arrange the facts in a sensible sequence (chronological, scale from small to large, or simple to advanced) so reading them in order feels deliberate.",
    "Never restate the previous fact; each must add something new.",
    `Each fact: "headline" is a lock-screen glanceable line under 60 characters.`,
    `"body" is 1-2 sentences, under 220 characters, delivering the fact in the requested voice.`,
    `"tag" is a 1-3 word label for the sub-topic.`,
    data.avoid?.length ? `Do NOT repeat these already-shown facts: ${data.avoid.join(" | ")}` : "",
    "Facts must be accurate. No hedging, no 'did you know' filler unless the voice calls for it.",
  ]
    .filter(Boolean)
    .join("\n");


  const { text } = await generateText({
    model: gateway()("google/gemini-3.6-flash"),
    system:
      'You are a curator of extremely well-chosen, verifiable facts for a lock-screen widget. You never invent facts. You reply with raw JSON only: {"facts":[{"headline":string,"body":string,"tag":string}]}',
    prompt,
  }).catch((error) => {
    throw friendlyAiError(error);
  });


  const parsed = extractJson(text, FactsSchema);
  if (!parsed?.facts.length) throw new Error("No facts returned");
  return { facts: parsed.facts.slice(0, data.count) as Fact[] };
}

export async function generateQuizCore(data: {
  topic: string;
  nicheLevel: number;
  tone: string;
  count: number;
  language?: "en" | "bn" | "ar";
  facts?: { headline: string; body: string }[];
}) {
  const languageName = data.language === "bn" ? "Bangla" : data.language === "ar" ? "Arabic" : "English";
  const prompt = [
    `Write the questions, answer options, and explanations in ${languageName}.`,
    `Topic: ${data.topic}`,
    `Specificity: ${NICHE_HINT[data.nicheLevel]}`,
    `Voice: ${TONE_HINT[data.tone]}`,
    `Write exactly ${data.count} multiple-choice quiz questions with 4 options each.`,
    data.facts?.length
      ? `Base them on these facts where possible:\n${data.facts
          .map((f) => `- ${f.headline}: ${f.body}`)
          .join("\n")}`
      : "",
    `"answerIndex" is the 0-based index of the correct option.`,
    `"explanation" is one short sentence (under 180 characters) revealing why, in the requested voice.`,
    "Wrong options must be plausible but clearly wrong to someone who knows the fact. Everything must be true and accurate.",
  ]
    .filter(Boolean)
    .join("\n");

  const { text } = await generateText({
    model: gateway()("google/gemini-3.6-flash"),
    system:
      'You write accurate, fair multiple-choice trivia. You reply with raw JSON only: {"questions":[{"question":string,"options":[string,string,string,string],"answerIndex":number,"explanation":string}]}',
    prompt,
  }).catch((error) => {
    throw friendlyAiError(error);
  });


  const parsed = extractJson(text, QuizSchema);
  if (!parsed?.questions.length) throw new Error("No questions returned");
  return { questions: parsed.questions.slice(0, data.count) as QuizQuestion[] };
}
