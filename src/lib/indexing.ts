import { prisma } from "@/lib/prisma";
import { chunkText } from "@/lib/chunking";
import { embedTexts } from "@/lib/embeddings";
import { normalizeText } from "@/lib/text";
import { Prisma } from "@prisma/client";
import { randomUUID } from "crypto";

function vectorLiteral(embedding: number[]): Prisma.Sql {
  const vector = `[${embedding.join(",")}]`;
  return Prisma.sql`${vector}::vector`;
}

export async function reindexDocument(documentId: string, contentText: string) {
  const normalized = normalizeText(contentText);
  const chunks = chunkText(normalized);

  await prisma.embedding.deleteMany({ where: { documentId } });

  if (!chunks.length) return;

  try {
    const embeddings = await embedTexts(chunks);

    for (let i = 0; i < chunks.length; i += 1) {
      const embedding = embeddings[i];
      if (!embedding?.length) continue;

      await prisma.$executeRaw(
        Prisma.sql`
          INSERT INTO "Embedding" ("id", "documentId", "chunkIndex", "content", "embedding")
          VALUES (${randomUUID()}, ${documentId}, ${i}, ${chunks[i]}, ${vectorLiteral(embedding)})
        `
      );
    }
  } catch (error) {
    console.warn("Skipping embedding reindex:", error);
  }
}
