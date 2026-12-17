import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { generateFactsCore, generateQuizCore } from "./facts.server";

const BaseSchema = z.object({
  topic: z.string().min(1),
  nicheLevel: z.number().min(1).max(5),
  tone: z.enum(["playful", "plain", "comedic", "interactive"]),
  count: z.number().min(1).max(32),
  language: z.enum(["en", "bn", "ar"]).default("en"),
});

const FactsInput = BaseSchema.extend({ avoid: z.array(z.string()).optional() });

const QuizInput = BaseSchema.extend({
  facts: z.array(z.object({ headline: z.string(), body: z.string() })).optional(),
});

export const generateFacts = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => FactsInput.parse(input))
  .handler(async ({ data }) => generateFactsCore(data));

export const generateQuiz = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => QuizInput.parse(input))
  .handler(async ({ data }) => generateQuizCore(data));
