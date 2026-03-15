import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const workspaceId = "demo-workspace";
  const email = "demo@aikb.dev";

  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    user = await prisma.user.create({ data: { email, name: "Demo User" } });
  }

  const workspace = await prisma.workspace.upsert({
    where: { id: workspaceId },
    update: {},
    create: { id: workspaceId, name: "AI Knowledge Base", ownerId: user.id },
  });

  return NextResponse.json({ workspaces: [workspace] });
}
