import { prisma } from '../lib/prisma';

// ─── POST /standups ────────────────────────────────────────────────────────────

export async function createStandup(data: {
  userId: string;
  sprintId: string;
  done: string;
  doing: string;
  blocked?: string;
}) {
  const sprint = await prisma.sprint.findUnique({ where: { id: data.sprintId } });
  if (!sprint) throw Object.assign(new Error('Sprint not found'), { statusCode: 404 });

  // Enforce one standup per user per calendar day
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const existing = await prisma.standupPost.findFirst({
    where: {
      userId: data.userId,
      sprintId: data.sprintId,
      createdAt: { gte: todayStart, lte: todayEnd },
    },
  });

  if (existing) {
    throw Object.assign(new Error('Already posted today'), { statusCode: 409 });
  }

  return prisma.standupPost.create({
    data,
    include: {
      user: { select: { id: true, name: true, level: true } },
    },
  });
}

// ─── GET /standups?sprintId=&userId= ──────────────────────────────────────────

export async function listStandups(filters: { sprintId?: string; userId?: string }) {
  const standups = await prisma.standupPost.findMany({
    where: {
      ...(filters.sprintId && { sprintId: filters.sprintId }),
      ...(filters.userId && { userId: filters.userId }),
    },
    include: {
      user: { select: { id: true, name: true, level: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return standups.map((s) => ({
    id: s.id,
    userId: s.userId,
    userName: s.user.name,
    userLevel: s.user.level,
    sprintId: s.sprintId,
    done: s.done,
    doing: s.doing,
    blocked: s.blocked,
    createdAt: s.createdAt,
  }));
}
