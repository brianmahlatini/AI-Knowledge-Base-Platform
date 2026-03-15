import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { reindexDocument } from "@/lib/indexing";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const documentId = body.documentId as string | undefined;

  if (!documentId) {
    return NextResponse.json({ error: "documentId is required" }, { status: 400 });
  }

  const document = await prisma.document.findUnique({
    where: { id: documentId },
    select: { contentText: true },
  });

  if (!document) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  await reindexDocument(documentId, document.contentText);

  return NextResponse.json({ status: "ok" });
}
