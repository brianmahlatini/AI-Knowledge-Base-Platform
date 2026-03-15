const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const email = 'demo@aikb.dev';
  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { name: 'Demo User', email },
  });

  const workspace = await prisma.workspace.upsert({
    where: { id: 'demo-workspace' },
    update: {},
    create: {
      id: 'demo-workspace',
      name: 'AI Knowledge Base',
      ownerId: user.id,
    },
  });

  const doc = await prisma.document.upsert({
    where: { id: 'demo-doc' },
    update: {},
    create: {
      id: 'demo-doc',
      workspaceId: workspace.id,
      title: 'Welcome to the AI Knowledge Base',
      contentJson: {
        type: 'doc',
        content: [
          {
            type: 'heading',
            attrs: { level: 1 },
            content: [{ type: 'text', text: 'AI Knowledge Base Platform' }],
          },
          {
            type: 'paragraph',
            content: [
              { type: 'text', text: 'This is a senior-level demo with vector search, summaries, and document chat.' },
            ],
          },
        ],
      },
      contentText:
        'AI Knowledge Base Platform. This is a senior-level demo with vector search, summaries, and document chat.',
    },
  });

  await prisma.documentVersion.create({
    data: {
      documentId: doc.id,
      version: 1,
      title: doc.title,
      contentJson: doc.contentJson,
      contentText: doc.contentText,
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
