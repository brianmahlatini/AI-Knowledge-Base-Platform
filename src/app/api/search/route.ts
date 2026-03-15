import { NextRequest, NextResponse } from "next/server";
import { searchWorkspace } from "@/lib/search";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const workspaceId = body.workspaceId as string | undefined;
  const query = body.query as string | undefined;

  if (!workspaceId || !query) {
    return NextResponse.json({ error: "workspaceId and query are required" }, { status: 400 });
  }

  const results = await searchWorkspace(workspaceId, query);
  return NextResponse.json({ results });
}
