import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { extractTextFromTiptap } from "@/lib/text";

export default async function SharePage({ params }: { params: { token: string } }) {
  const share = await prisma.documentShare.findUnique({
    where: { token: params.token },
    include: { document: true },
  });

  if (!share || share.revokedAt) {
    notFound();
  }

  const contentText = extractTextFromTiptap(share.document.contentJson as any);

  return (
    <div className="min-h-screen bg-sand-50 px-6 py-12 text-graphite-900">
      <div className="mx-auto w-full max-w-3xl">
        <p className="text-xs uppercase tracking-[0.3em] text-graphite-500">Shared Document</p>
        <h1 className="mt-3 text-3xl font-semibold text-graphite-950">{share.document.title}</h1>
        <div className="mt-8 whitespace-pre-wrap rounded-2xl border border-graphite-200 bg-white p-6 text-lg leading-8 shadow-sm">
          {contentText || "This document is empty."}
        </div>
      </div>
    </div>
  );
}
