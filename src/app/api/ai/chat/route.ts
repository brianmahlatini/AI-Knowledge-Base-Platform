import { NextRequest, NextResponse } from "next/server";
import { searchDocument } from "@/lib/search";
import { getOpenAIClient } from "@/lib/openai";
import { env } from "@/lib/env";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const documentId = body.documentId as string | undefined;
    const question = body.question as string | undefined;

    if (!documentId || !question) {
      return NextResponse.json({ error: "documentId and question are required" }, { status: 400 });
    }

    const chunks = await searchDocument(documentId, question, 6);
    if (chunks.length === 0) {
      return NextResponse.json({
        answer: "I don't have enough indexed content to answer that yet. Try saving the document first.",
        sources: [],
      });
    }

    const context = chunks
      .map((chunk, index) => `Source ${index + 1} (chunk ${chunk.chunkIndex}): ${chunk.content}`)
      .join("\n\n");

    const openai = getOpenAIClient();
    const response = await openai.responses.create({
      model: env.OPENAI_MODEL,
      input: [
        {
          role: "system",
          content:
            "You are a precise document assistant. Answer using only the provided sources. If the sources do not contain the answer, say you do not know.",
        },
        {
          role: "user",
          content: `Question: ${question}\n\nSources:\n${context}`,
        },
      ],
    });

    return NextResponse.json({
      answer: response.output_text,
      sources: chunks,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
