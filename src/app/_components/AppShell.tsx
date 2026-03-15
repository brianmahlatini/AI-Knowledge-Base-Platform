"use client";

import { useEffect, useMemo, useState } from "react";
import { KnowledgeEditor } from "@/app/_components/KnowledgeEditor";
import clsx from "clsx";
import {
  Bot,
  FilePlus2,
  Loader2,
  Search,
  Share2,
  Sparkles,
  Save,
  History,
} from "lucide-react";

type Workspace = {
  id: string;
  name: string;
};

type DocumentSummary = {
  id: string;
  title: string;
  updatedAt: string;
};

type DocumentDetail = {
  id: string;
  title: string;
  contentJson: Record<string, unknown>;
  updatedAt: string;
  workspaceId: string;
};

type Version = {
  id: string;
  version: number;
  title: string;
  createdAt: string;
  contentJson: Record<string, unknown>;
};

type SearchResult = {
  documentId: string;
  title: string;
  content: string;
  distance: number;
};

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const demoWorkspaceId = "demo-workspace";

async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? "Request failed");
  }

  return response.json();
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

export function AppShell() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [documents, setDocuments] = useState<DocumentSummary[]>([]);
  const [activeDoc, setActiveDoc] = useState<DocumentDetail | null>(null);
  const [editorContent, setEditorContent] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [summary, setSummary] = useState("");
  const [question, setQuestion] = useState("");
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [versions, setVersions] = useState<Version[]>([]);
  const [showVersions, setShowVersions] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);

  const workspaceId = workspaces[0]?.id ?? demoWorkspaceId;

  useEffect(() => {
    fetchJSON<{ workspaces: Workspace[] }>("/api/workspaces")
      .then((data) => setWorkspaces(data.workspaces))
      .catch(() => setWorkspaces([{ id: demoWorkspaceId, name: "AI Knowledge Base" }]));
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchJSON<{ documents: DocumentSummary[] }>(`/api/documents?workspaceId=${workspaceId}`)
      .then((data) => {
        setDocuments(data.documents);
        if (data.documents.length > 0) {
          return loadDocument(data.documents[0].id);
        }
      })
      .finally(() => setLoading(false));
  }, [workspaceId]);

  const hasUnsavedChanges = useMemo(() => {
    if (!activeDoc || !editorContent) return false;
    return JSON.stringify(activeDoc.contentJson) !== JSON.stringify(editorContent);
  }, [activeDoc, editorContent]);

  async function loadDocument(id: string) {
    const data = await fetchJSON<{ document: DocumentDetail }>(`/api/documents/${id}`);
    setActiveDoc(data.document);
    setEditorContent(data.document.contentJson);
    setSummary("");
    setShareUrl(null);
  }

  async function createDocument() {
    setSaving(true);
    try {
      const data = await fetchJSON<{ document: DocumentDetail }>("/api/documents", {
        method: "POST",
        body: JSON.stringify({ workspaceId, title: "Untitled" }),
      });
      setDocuments((prev) => [data.document, ...prev]);
      await loadDocument(data.document.id);
    } finally {
      setSaving(false);
    }
  }

  async function saveDocument() {
    if (!activeDoc || !editorContent) return;
    setSaving(true);
    try {
      const data = await fetchJSON<{ document: DocumentDetail }>(`/api/documents/${activeDoc.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          title: activeDoc.title,
          contentJson: editorContent,
        }),
      });
      setActiveDoc(data.document);
      setDocuments((prev) =>
        prev.map((doc) =>
          doc.id === data.document.id
            ? { ...doc, title: data.document.title, updatedAt: data.document.updatedAt }
            : doc
        )
      );
    } finally {
      setSaving(false);
    }
  }

  async function runSearch() {
    if (!searchQuery.trim()) return;
    const data = await fetchJSON<{ results: SearchResult[] }>("/api/search", {
      method: "POST",
      body: JSON.stringify({ workspaceId, query: searchQuery }),
    });
    setSearchResults(data.results);
  }

  async function getSummary() {
    if (!activeDoc) return;
    setAiBusy(true);
    try {
      const data = await fetchJSON<{ summary: string }>("/api/ai/summary", {
        method: "POST",
        body: JSON.stringify({ documentId: activeDoc.id }),
      });
      setSummary(data.summary);
    } finally {
      setAiBusy(false);
    }
  }

  async function askQuestion() {
    if (!activeDoc || !question.trim()) return;
    setAiBusy(true);
    const message = question.trim();
    setChat((prev) => [...prev, { role: "user", content: message }]);
    setQuestion("");

    try {
      const data = await fetchJSON<{ answer: string }>("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ documentId: activeDoc.id, question: message }),
      });
      setChat((prev) => [...prev, { role: "assistant", content: data.answer }]);
    } finally {
      setAiBusy(false);
    }
  }

  async function toggleVersions() {
    if (!activeDoc) return;
    if (!showVersions) {
      const data = await fetchJSON<{ versions: Version[] }>(`/api/documents/${activeDoc.id}/versions`);
      setVersions(data.versions);
    }
    setShowVersions((prev) => !prev);
  }

  async function createShareLink() {
    if (!activeDoc) return;
    const data = await fetchJSON<{ shareUrl: string }>(`/api/documents/${activeDoc.id}/share`, {
      method: "POST",
    });
    setShareUrl(data.shareUrl);
  }

  return (
    <div className="min-h-screen bg-sand-50">
      <div className="grid min-h-screen grid-cols-[280px_minmax(0,1fr)_340px]">
        <aside className="flex flex-col gap-6 border-r border-graphite-200 bg-white/80 px-6 py-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-graphite-500">Workspace</p>
            <h2 className="mt-2 text-xl font-semibold text-graphite-950">
              {workspaces[0]?.name ?? "AI Knowledge Base"}
            </h2>
          </div>

          <button
            className="inline-flex items-center gap-2 rounded-full bg-graphite-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-graphite-700"
            onClick={createDocument}
          >
            <FilePlus2 size={16} />
            New Document
          </button>

          <div>
            <div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-graphite-500">
              Documents
            </div>
            <div className="space-y-2">
              {documents.map((doc) => (
                <button
                  key={doc.id}
                  onClick={() => loadDocument(doc.id)}
                  className={clsx(
                    "w-full rounded-2xl border px-4 py-3 text-left transition",
                    activeDoc?.id === doc.id
                      ? "border-graphite-900 bg-graphite-950 text-white"
                      : "border-graphite-200 bg-white hover:border-graphite-400"
                  )}
                >
                  <div className="text-sm font-semibold">{doc.title}</div>
                  <div
                    className={clsx(
                      "mt-1 text-xs",
                      activeDoc?.id === doc.id ? "text-white/70" : "text-graphite-500"
                    )}
                  >
                    Updated {formatDate(doc.updatedAt)}
                  </div>
                </button>
              ))}
              {documents.length === 0 && (
                <div className="rounded-2xl border border-dashed border-graphite-300 bg-white px-4 py-6 text-sm text-graphite-500">
                  No documents yet.
                </div>
              )}
            </div>
          </div>
        </aside>

        <main className="flex flex-col gap-6 px-8 py-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-graphite-500">Document</p>
              <input
                className="mt-2 w-full max-w-xl border-b border-transparent bg-transparent text-3xl font-semibold text-graphite-950 outline-none transition focus:border-graphite-400"
                value={activeDoc?.title ?? ""}
                onChange={(event) =>
                  setActiveDoc((prev) => (prev ? { ...prev, title: event.target.value } : prev))
                }
                placeholder="Untitled"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                className={clsx(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition",
                  hasUnsavedChanges
                    ? "border-cobalt-500 bg-cobalt-500 text-white hover:bg-cobalt-600"
                    : "border-graphite-200 bg-white text-graphite-500"
                )}
                disabled={!hasUnsavedChanges || saving}
                onClick={saveDocument}
              >
                {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                Save
              </button>
              <button
                className="inline-flex items-center gap-2 rounded-full border border-graphite-200 bg-white px-4 py-2 text-sm font-semibold text-graphite-700"
                onClick={toggleVersions}
              >
                <History size={16} />
                Versions
              </button>
              <button
                className="inline-flex items-center gap-2 rounded-full border border-graphite-200 bg-white px-4 py-2 text-sm font-semibold text-graphite-700"
                onClick={createShareLink}
              >
                <Share2 size={16} />
                Share
              </button>
            </div>
          </div>

          {shareUrl && (
            <div className="rounded-2xl border border-cobalt-400/40 bg-cobalt-400/10 px-4 py-3 text-sm text-graphite-700">
              Share link: <span className="font-semibold text-graphite-900">{shareUrl}</span>
            </div>
          )}

          <div className="grid flex-1 grid-rows-[1fr_auto] gap-6">
            <KnowledgeEditor content={editorContent} onChange={setEditorContent} />

            {showVersions && (
              <div className="rounded-2xl border border-graphite-200 bg-white px-6 py-4">
                <div className="mb-3 text-sm font-semibold text-graphite-900">Version History</div>
                <div className="space-y-3">
                  {versions.map((version) => (
                    <div key={version.id} className="rounded-xl border border-graphite-200 px-4 py-3">
                      <div className="text-sm font-semibold">v{version.version}</div>
                      <div className="text-xs text-graphite-500">{formatDate(version.createdAt)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>

        <aside className="flex flex-col gap-6 border-l border-graphite-200 bg-white/70 px-6 py-6">
          <div className="rounded-2xl border border-graphite-200 bg-white px-4 py-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-graphite-900">
              <Search size={16} />
              Semantic Search
            </div>
            <div className="mt-3 flex gap-2">
              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Ask the knowledge base..."
                className="flex-1 rounded-full border border-graphite-200 px-4 py-2 text-sm outline-none focus:border-cobalt-400"
              />
              <button
                onClick={runSearch}
                className="rounded-full bg-graphite-950 px-4 py-2 text-sm font-semibold text-white"
              >
                Go
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {searchResults.map((result) => (
                <div key={`${result.documentId}-${result.content.slice(0, 10)}`} className="rounded-xl border border-graphite-200 px-3 py-2">
                  <div className="text-xs uppercase tracking-[0.2em] text-graphite-500">{result.title}</div>
                  <p className="mt-2 max-h-16 overflow-hidden text-sm text-graphite-700">{result.content}</p>
                </div>
              ))}
              {searchResults.length === 0 && (
                <p className="text-sm text-graphite-500">No semantic results yet.</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-graphite-200 bg-white px-4 py-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-graphite-900">
              <Sparkles size={16} />
              AI Summary
            </div>
            <button
              onClick={getSummary}
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-cobalt-500 px-4 py-2 text-sm font-semibold text-white"
              disabled={aiBusy}
            >
              {aiBusy ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
              Generate Summary
            </button>
            {summary && (
              <div className="mt-4 whitespace-pre-wrap rounded-xl border border-cobalt-400/40 bg-cobalt-400/10 px-4 py-3 text-sm text-graphite-700">
                {summary}
              </div>
            )}
          </div>

          <div className="flex flex-1 flex-col rounded-2xl border border-graphite-200 bg-white px-4 py-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-graphite-900">
              <Bot size={16} />
              Document Assistant
            </div>
            <div className="mt-4 flex-1 space-y-3 overflow-auto">
              {chat.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={clsx(
                    "rounded-xl px-3 py-2 text-sm",
                    message.role === "user"
                      ? "ml-6 bg-graphite-950 text-white"
                      : "mr-6 border border-graphite-200 bg-graphite-50 text-graphite-700"
                  )}
                >
                  {message.content}
                </div>
              ))}
              {chat.length === 0 && (
                <p className="text-sm text-graphite-500">Ask the assistant about this document.</p>
              )}
            </div>
            <div className="mt-4 flex gap-2">
              <input
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask a question..."
                className="flex-1 rounded-full border border-graphite-200 px-4 py-2 text-sm outline-none focus:border-cobalt-400"
              />
              <button
                onClick={askQuestion}
                className="rounded-full bg-graphite-950 px-4 py-2 text-sm font-semibold text-white"
                disabled={aiBusy}
              >
                {aiBusy ? <Loader2 className="animate-spin" size={16} /> : "Ask"}
              </button>
            </div>
          </div>
        </aside>
      </div>

      {loading && (
        <div className="fixed inset-0 flex items-center justify-center bg-sand-50/80 text-graphite-900">
          <div className="flex items-center gap-3 rounded-full bg-white px-5 py-3 text-sm font-semibold shadow-sm">
            <Loader2 className="animate-spin" size={16} />
            Loading workspace...
          </div>
        </div>
      )}
    </div>
  );
}
