export type TiptapNode = {
  type?: string;
  text?: string;
  content?: TiptapNode[];
};

export function extractTextFromTiptap(node: TiptapNode | null | undefined): string {
  if (!node) return "";
  if (node.text) return node.text;
  if (!node.content) return "";

  return node.content.map(extractTextFromTiptap).filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

export function normalizeText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}
