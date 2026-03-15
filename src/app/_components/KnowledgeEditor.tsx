"use client";

import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Link from "@tiptap/extension-link";
import Typography from "@tiptap/extension-typography";

const defaultContent = {
  type: "doc",
  content: [{ type: "paragraph", content: [{ type: "text", text: "" }] }],
};

type EditorProps = {
  content: Record<string, unknown> | null;
  onChange: (content: Record<string, unknown>) => void;
};

export function KnowledgeEditor({ content, onChange }: EditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Typography,
      Link.configure({ openOnClick: false }),
      Placeholder.configure({
        placeholder: "Start writing, paste ideas, or ask the AI to draft...",
      }),
    ],
    immediatelyRender: false,
    content: content ?? defaultContent,
    editorProps: {
      attributes: {
        class:
          "max-w-none text-base leading-7 text-graphite-900 focus:outline-none [&_h1]:text-3xl [&_h1]:font-semibold [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:text-xl [&_h3]:font-semibold [&_p]:mb-4",
      },
    },
    onUpdate({ editor }) {
      onChange(editor.getJSON());
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (!content) return;
    editor.commands.setContent(content, false);
  }, [content, editor]);

  return (
    <div className="h-full rounded-2xl border border-graphite-200 bg-white px-6 py-5 shadow-sm">
      <EditorContent editor={editor} />
    </div>
  );
}
