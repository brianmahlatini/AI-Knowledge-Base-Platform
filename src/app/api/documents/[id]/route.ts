import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { extractTextFromTiptap, normalizeText } from "@/lib/text";
import { reindexDocument } from "@/lib/indexing";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const document = await prisma.document.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      contentJson: true,
      updatedAt: true,
      workspaceId: true,
    },
  });

  if (!document) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  return NextResponse.json({ document });
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const title = body.title as string | undefined;
  const contentJson = body.contentJson as Record<string, unknown> | undefined;

  const existing = await prisma.document.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  const nextTitle = title ?? existing.title;
  const nextContentJson = contentJson ?? (existing.contentJson as Record<string, unknown>);
  const nextContentText = normalizeText(extractTextFromTiptap(nextContentJson));

  const versionCount = await prisma.documentVersion.count({ where: { documentId: id } });

  const document = await prisma.document.update({
    where: { id },
    data: {
      title: nextTitle,
      contentJson: nextContentJson,
      contentText: nextContentText,
      versions: {
        create: {
          version: versionCount + 1,
          title: nextTitle,
          contentJson: nextContentJson,
          contentText: nextContentText,
        },
      },
    },
  });

  await reindexDocument(document.id, document.contentText);

  return NextResponse.json({ document });
}
