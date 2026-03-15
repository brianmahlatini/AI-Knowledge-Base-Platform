import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { randomUUID } from "crypto";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const document = await prisma.document.findUnique({ where: { id } });
  if (!document) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  const token = randomUUID();
  await prisma.documentShare.create({
    data: {
      documentId: document.id,
      token,
    },
  });

  const origin = new URL(request.url).origin;
  return NextResponse.json({ token, shareUrl: `${origin}/share/${token}` });
}
