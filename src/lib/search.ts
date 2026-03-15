import { Prisma } from "@prisma/client";
import { embedText } from "@/lib/embeddings";
import { prisma } from "@/lib/prisma";

function vectorLiteral(embedding: number[]): Prisma.Sql {
  const vector = `[${embedding.join(",")}]`;
  return Prisma.sql`${vector}::vector`;
}

export async function searchWorkspace(workspaceId: string, query: string, topK = 8) {
  const embedding = await embedText(query);
  if (!embedding.length) return [];

  const rows = await prisma.$queryRaw<
    Array<{ documentId: string; title: string; content: string; distance: number }>
  >(
    Prisma.sql`
      SELECT e."documentId", d."title", e."content", (e."embedding" <=> ${vectorLiteral(embedding)}) AS distance
      FROM "Embedding" e
      JOIN "Document" d ON d."id" = e."documentId"
      WHERE d."workspaceId" = ${workspaceId}
      ORDER BY e."embedding" <=> ${vectorLiteral(embedding)}
      LIMIT ${topK}
    `
  );

  return rows;
}

export async function searchDocument(documentId: string, query: string, topK = 5) {
  const embedding = await embedText(query);
  if (!embedding.length) return [];

  const rows = await prisma.$queryRaw<
    Array<{ content: string; distance: number; chunkIndex: number }>
  >(
    Prisma.sql`
      SELECT e."content", e."chunkIndex", (e."embedding" <=> ${vectorLiteral(embedding)}) AS distance
      FROM "Embedding" e
      WHERE e."documentId" = ${documentId}
      ORDER BY e."embedding" <=> ${vectorLiteral(embedding)}
      LIMIT ${topK}
    `
  );

  return rows;
}
