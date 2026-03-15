import { env } from "@/lib/env";
import { getOpenAIClient } from "@/lib/openai";

export async function embedText(input: string): Promise<number[]> {
  const openai = getOpenAIClient();
  const response = await openai.embeddings.create({
    model: env.OPENAI_EMBEDDING_MODEL,
    input,
  });

  return response.data[0]?.embedding ?? [];
}

export async function embedTexts(inputs: string[]): Promise<number[][]> {
  if (!inputs.length) return [];
  const openai = getOpenAIClient();
  const response = await openai.embeddings.create({
    model: env.OPENAI_EMBEDDING_MODEL,
    input: inputs,
  });

  return response.data.map((item) => item.embedding);
}
