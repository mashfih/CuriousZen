import { createServerFn } from "@tanstack/react-start";
import { generateText, Output, NoObjectGeneratedError } from "ai";
import { z } from "zod";

import { createLovableAiGatewayProvider } from "./ai-gateway.server";

const InputSchema = z.object({
  topic: z.string().min(1),
  nicheLevel: z.number().min(1).max(5),
  tone: z.enum(["playful", "plain", "comedic", "interactive"]),
  count: z.number().min(1).max(12),
  avoid: z.array(z.string()).optional(),
});

const OutputSchema = z.object({
  facts: z.array(
    z.object({
      headline: z.string(),
      body: z.string(),
      tag: z.string(),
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
  interactive: "addressed to the reader with a question or tiny challenge that makes them think before the reveal",
};

export const generateFacts = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("Missing LOVABLE_API_KEY");

    const gateway = createLovableAiGatewayProvider(key);

    const prompt = [
      `Topic: ${data.topic}`,
      `Specificity: ${NICHE_HINT[data.nicheLevel]}`,
      `Voice: ${TONE_HINT[data.tone]}`,
      `Produce exactly ${data.count} true facts.`,
      `Each fact: "headline" is a lock-screen glanceable line under 60 characters.`,
      `"body" is 1-2 sentences, under 220 characters, delivering the fact in the requested voice.`,
      `"tag" is a 1-3 word label for the sub-topic.`,
      data.avoid?.length ? `Do NOT repeat these already-shown facts: ${data.avoid.join(" | ")}` : "",
      "Facts must be accurate. No hedging, no 'did you know' filler unless the voice calls for it.",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const { output } = await generateText({
        model: gateway("google/gemini-3.6-flash"),
        system:
          "You are a curator of extremely well-chosen, verifiable facts for a lock-screen widget. You never invent facts.",
        prompt,
        output: Output.object({ schema: OutputSchema }),
      });
      return { facts: output.facts.slice(0, data.count) };
    } catch (error) {
      if (NoObjectGeneratedError.isInstance(error) && error.text) {
        try {
          const parsed = OutputSchema.parse(JSON.parse(error.text));
          return { facts: parsed.facts.slice(0, data.count) };
        } catch {
          /* fall through */
        }
      }
      throw error;
    }
  });
