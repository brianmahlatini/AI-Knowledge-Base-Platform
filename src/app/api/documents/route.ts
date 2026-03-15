import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { extractTextFromTiptap, normalizeText } from "@/lib/text";
import { reindexDocument } from "@/lib/indexing";

const emptyDoc = {
  type: "doc",
  content: [
    {
      type: "paragraph",
      content: [{ type: "text", text: "Start writing your knowledge..." }],
    },
  ],
};

export async function GET(request: NextRequest) {
  const workspaceId = request.nextUrl.searchParams.get("workspaceId");
  if (!workspaceId) {
    return NextResponse.json({ error: "workspaceId is required" }, { status: 400 });
  }

  const documents = await prisma.document.findMany({
    where: { workspaceId },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      updatedAt: true,
    },
  });

  return NextResponse.json({ documents });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const workspaceId = body.workspaceId as string | undefined;
  const title = (body.title as string | undefined) ?? "Untitled";

  if (!workspaceId) {
    return NextResponse.json({ error: "workspaceId is required" }, { status: 400 });
  }

  const contentJson = body.contentJson ?? emptyDoc;
  const contentText = normalizeText(extractTextFromTiptap(contentJson));

  const document = await prisma.document.create({
    data: {
      workspaceId,
      title,
      contentJson,
      contentText,
      versions: {
        create: {
          version: 1,
          title,
          contentJson,
          contentText,
        },
      },
    },
  });

  await reindexDocument(document.id, document.contentText);

  return NextResponse.json({ document });
}
