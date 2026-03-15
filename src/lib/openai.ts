import OpenAI from "openai";
import { env } from "@/lib/env";

export function getOpenAIClient() {
  if (!env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not set. Add it to your .env.local or Docker env.");
  }

  return new OpenAI({
    apiKey: env.OPENAI_API_KEY,
  });
}
