import { prisma } from '../lib/prisma';

// ─── GET /wiki?projectAssignmentId= ───────────────────────────────────────────

export async function listWikiPages(projectAssignmentId: string) {
  const assignment = await prisma.projectAssignment.findUnique({
    where: { id: projectAssignmentId },
  });
  if (!assignment) {
    throw Object.assign(new Error('Project assignment not found'), { statusCode: 404 });
  }

  const pages = await prisma.wikiPage.findMany({
    where: { projectAssignmentId },
    orderBy: { updatedAt: 'desc' },
  });

  return pages.map((p) => {
    // Extract plain-text preview from Tiptap JSON (best-effort)
    const preview = extractTextPreview(p.content, 200);
    return {
      id: p.id,
      title: p.title,
      updatedAt: p.updatedAt,
      preview,
    };
  });
}

// ─── GET /wiki/:id ────────────────────────────────────────────────────────────

export async function getWikiPage(id: string) {
  return prisma.wikiPage.findUnique({ where: { id } });
}

// ─── POST /wiki ───────────────────────────────────────────────────────────────

export async function createWikiPage(data: {
  projectAssignmentId: string;
  title: string;
  content: object;
}) {
  const assignment = await prisma.projectAssignment.findUnique({
    where: { id: data.projectAssignmentId },
  });
  if (!assignment) {
    throw Object.assign(new Error('Project assignment not found'), { statusCode: 404 });
  }

  return prisma.wikiPage.create({ data });
}

// ─── PUT /wiki/:id ────────────────────────────────────────────────────────────

export async function updateWikiPage(
  id: string,
  data: { title?: string; content?: object }
) {
  const page = await prisma.wikiPage.findUnique({ where: { id } });
  if (!page) throw Object.assign(new Error('Wiki page not found'), { statusCode: 404 });

  return prisma.wikiPage.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.content !== undefined && { content: data.content }),
    },
  });
}

// ─── DELETE /wiki/:id ─────────────────────────────────────────────────────────

export async function deleteWikiPage(id: string) {
  const page = await prisma.wikiPage.findUnique({ where: { id } });
  if (!page) throw Object.assign(new Error('Wiki page not found'), { statusCode: 404 });

  await prisma.wikiPage.delete({ where: { id } });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function extractTextPreview(content: unknown, maxLength: number): string {
  try {
    const chunks: string[] = [];
    collectText(content, chunks);
    const text = chunks.join(' ').trim();
    return text.length <= maxLength ? text : text.slice(0, maxLength) + '…';
  } catch {
    return '';
  }
}

function collectText(node: unknown, out: string[]): void {
  if (!node || typeof node !== 'object') return;
  const n = node as Record<string, unknown>;

  if (typeof n['text'] === 'string' && n['text'].trim()) {
    out.push(n['text']);
  }

  if (Array.isArray(n['content'])) {
    for (const child of n['content']) collectText(child, out);
  }
}
