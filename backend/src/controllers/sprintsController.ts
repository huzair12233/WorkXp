import { SprintStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';

// ─── POST /sprints ─────────────────────────────────────────────────────────────

export async function createSprint(data: {
  projectAssignmentId: string;
  number: number;
  startDate: Date;
  endDate: Date;
}) {
  return prisma.$transaction(async (tx) => {
    const assignment = await tx.projectAssignment.findUnique({
      where: { id: data.projectAssignmentId },
    });
    if (!assignment) {
      throw Object.assign(new Error('Project assignment not found'), { statusCode: 404 });
    }

    const existing = await tx.sprint.findUnique({
      where: {
        projectAssignmentId_number: {
          projectAssignmentId: data.projectAssignmentId,
          number: data.number,
        },
      },
    });
    if (existing) {
      throw Object.assign(new Error(`Sprint ${data.number} already exists for this assignment`), {
        statusCode: 409,
      });
    }

    const sprint = await tx.sprint.create({
      data: {
        ...data,
        status: 'Planning',
        tasks: {
          createMany: {
            data: Array.from({ length: 5 }, (_, i) => ({
              title: `Task ${i + 1} — to be defined`,
              status: 'Todo',
            })),
          },
        },
      },
      include: { tasks: true },
    });

    return sprint;
  });
}

// ─── GET /sprints/:id ──────────────────────────────────────────────────────────

export async function getSprintDetail(id: string) {
  const sprint = await prisma.sprint.findUnique({
    where: { id },
    include: {
      tasks: {
        include: {
          assignee: { select: { id: true, name: true, level: true } },
        },
        orderBy: { createdAt: 'asc' },
      },
      standups: {
        where: {
          createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
        },
        include: {
          user: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
      assignment: {
        include: {
          project: { select: { id: true, title: true } },
          team: {
            include: {
              members: {
                include: {
                  user: { select: { id: true, name: true, level: true, track: true } },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!sprint) return null;

  const grouped = {
    todo: sprint.tasks.filter((t) => t.status === 'Todo'),
    inProgress: sprint.tasks.filter((t) => t.status === 'InProgress'),
    inReview: sprint.tasks.filter((t) => t.status === 'InReview'),
    done: sprint.tasks.filter((t) => t.status === 'Done'),
  };

  const daysRemaining = Math.max(
    0,
    Math.ceil((sprint.endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  );

  const teamMembers = sprint.assignment.team.members.map((m) => ({
    userId: m.userId,
    name: m.user.name,
    level: m.user.level,
    track: m.user.track,
    role: m.role,
  }));

  return {
    id: sprint.id,
    number: sprint.number,
    status: sprint.status,
    startDate: sprint.startDate,
    endDate: sprint.endDate,
    projectAssignmentId: sprint.projectAssignmentId,
    projectTitle: sprint.assignment.project.title,
    daysRemaining,
    tasks: grouped,
    standups: sprint.standups.map((s) => ({
      id: s.id,
      userId: s.userId,
      userName: s.user.name,
      done: s.done,
      doing: s.doing,
      blocked: s.blocked ?? null,
      createdAt: s.createdAt,
    })),
    teamMembers,
  };
}

// ─── PUT /sprints/:id/status ───────────────────────────────────────────────────

export async function updateSprintStatus(id: string, status: SprintStatus) {
  const sprint = await prisma.sprint.findUnique({
    where: { id },
    include: {
      tasks: { where: { status: 'Done' }, select: { assigneeId: true } },
      assignment: {
        include: {
          team: { include: { members: { select: { userId: true } } } },
        },
      },
    },
  });

  if (!sprint) {
    throw Object.assign(new Error('Sprint not found'), { statusCode: 404 });
  }

  const updated = await prisma.sprint.update({
    where: { id },
    data: { status },
  });

  // Award XP when transitioning to Done
  if (status === 'Done') {
    // Count completed tasks per user
    const xpMap = new Map<string, number>();
    for (const task of sprint.tasks) {
      if (task.assigneeId) {
        xpMap.set(task.assigneeId, (xpMap.get(task.assigneeId) ?? 0) + 10);
      }
    }

    await Promise.all(
      Array.from(xpMap.entries()).map(([userId, xp]) =>
        prisma.user.update({
          where: { id: userId },
          data: { xp: { increment: xp } },
        })
      )
    );
  }

  return updated;
}

// ─── GET /sprints?projectAssignmentId= ────────────────────────────────────────

export async function listSprints(projectAssignmentId: string) {
  const assignment = await prisma.projectAssignment.findUnique({
    where: { id: projectAssignmentId },
  });
  if (!assignment) {
    throw Object.assign(new Error('Project assignment not found'), { statusCode: 404 });
  }

  return prisma.sprint.findMany({
    where: { projectAssignmentId },
    include: {
      tasks: {
        select: { id: true, status: true, storyPoints: true },
      },
    },
    orderBy: { number: 'asc' },
  });
}
