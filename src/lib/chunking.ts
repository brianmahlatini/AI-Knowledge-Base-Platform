export function chunkText(text: string, size = 1200, overlap = 200): string[] {
  if (!text) return [];
  const chunks: string[] = [];
  let start = 0;
  const normalized = text.replace(/\s+/g, " ").trim();

  while (start < normalized.length) {
    const end = Math.min(start + size, normalized.length);
    const slice = normalized.slice(start, end).trim();
    if (slice) chunks.push(slice);
    if (end === normalized.length) break;
    start = Math.max(end - overlap, 0);
  }

  return chunks;
}
