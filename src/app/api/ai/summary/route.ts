import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOpenAIClient } from "@/lib/openai";
import { env } from "@/lib/env";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const documentId = body.documentId as string | undefined;

    if (!documentId) {
      return NextResponse.json({ error: "documentId is required" }, { status: 400 });
    }

    const document = await prisma.document.findUnique({
      where: { id: documentId },
      select: { title: true, contentText: true },
    });

    if (!document) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    const openai = getOpenAIClient();
    const response = await openai.responses.create({
      model: env.OPENAI_MODEL,
      input: [
        {
          role: "system",
          content:
            "You create crisp, executive-ready summaries. Return 4-6 bullet points plus 1 short paragraph of key takeaways.",
        },
        {
          role: "user",
          content: `Summarize the document titled \"${document.title}\":\n\n${document.contentText}`,
        },
      ],
    });

    return NextResponse.json({ summary: response.output_text });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
