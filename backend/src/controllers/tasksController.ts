import { TaskStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';

// ─── Helpers ───────────────────────────────────────────────────────────────────

const TASK_WITH_ASSIGNEE = {
  id: true,
  title: true,
  status: true,
  storyPoints: true,
  sortOrder: true,
  completedAt: true,
  createdAt: true,
  sprintId: true,
  assigneeId: true,
  assignee: {
    select: { id: true, name: true, level: true },
  },
} as const;

function groupByStatus(tasks: Awaited<ReturnType<typeof fetchSprintTasks>>) {
  return {
    todo: tasks.filter((t) => t.status === 'Todo'),
    inProgress: tasks.filter((t) => t.status === 'InProgress'),
    inReview: tasks.filter((t) => t.status === 'InReview'),
    done: tasks.filter((t) => t.status === 'Done'),
  };
}

async function fetchSprintTasks(sprintId: string) {
  return prisma.task.findMany({
    where: { sprintId },
    select: TASK_WITH_ASSIGNEE,
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });
}

// ─── GET /tasks?sprintId= ──────────────────────────────────────────────────────

export async function listTasksBySprint(sprintId: string) {
  const sprint = await prisma.sprint.findUnique({ where: { id: sprintId } });
  if (!sprint) throw Object.assign(new Error('Sprint not found'), { statusCode: 404 });

  const tasks = await fetchSprintTasks(sprintId);
  return groupByStatus(tasks);
}

// ─── POST /tasks ───────────────────────────────────────────────────────────────

export async function createTask(data: {
  sprintId: string;
  title: string;
  assigneeId?: string;
  storyPoints?: number;
  status?: TaskStatus;
}) {
  // Validate sprint exists and get team membership for assignee check
  const sprint = await prisma.sprint.findUnique({
    where: { id: data.sprintId },
    include: {
      assignment: {
        include: { team: { include: { members: { select: { userId: true } } } } },
      },
    },
  });
  if (!sprint) throw Object.assign(new Error('Sprint not found'), { statusCode: 404 });

  if (data.assigneeId) {
    const isMember = sprint.assignment.team.members.some((m) => m.userId === data.assigneeId);
    if (!isMember) {
      throw Object.assign(new Error('Assignee is not a member of this sprint\'s team'), {
        statusCode: 400,
      });
    }
  }

  // Place new task at end of its status column
  const maxOrder = await prisma.task.aggregate({
    where: { sprintId: data.sprintId, status: data.status ?? 'Todo' },
    _max: { sortOrder: true },
  });

  return prisma.task.create({
    data: {
      sprintId: data.sprintId,
      title: data.title,
      assigneeId: data.assigneeId,
      storyPoints: data.storyPoints,
      status: data.status ?? 'Todo',
      sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
    },
    select: TASK_WITH_ASSIGNEE,
  });
}

// ─── PUT /tasks/:id ────────────────────────────────────────────────────────────

export async function updateTask(
  id: string,
  data: {
    title?: string;
    assigneeId?: string | null;
    status?: TaskStatus;
    storyPoints?: number | null;
  }
) {
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) throw Object.assign(new Error('Task not found'), { statusCode: 404 });

  let completedAt: Date | null | undefined;
  if (data.status === 'Done') {
    completedAt = new Date();
  } else if (data.status !== undefined) {
    completedAt = null; // moving away from Done clears completedAt
  }
  // completedAt stays undefined when status is not changing (no update to the field)

  const updated = await prisma.task.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.assigneeId !== undefined && { assigneeId: data.assigneeId }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.storyPoints !== undefined && { storyPoints: data.storyPoints }),
      ...(completedAt !== undefined && { completedAt }),
    },
    select: TASK_WITH_ASSIGNEE,
  });

  // TODO: emit task:moved event via Socket.io
  // getIO().to(task.sprintId).emit('task:moved', { taskId: id, status: updated.status });

  return updated;
}

// ─── DELETE /tasks/:id ─────────────────────────────────────────────────────────

export async function deleteTask(id: string) {
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) throw Object.assign(new Error('Task not found'), { statusCode: 404 });

  await prisma.task.delete({ where: { id } });
}

// ─── PATCH /tasks/reorder ──────────────────────────────────────────────────────

export async function reorderTasks(sprintId: string, taskIds: string[]) {
  const sprint = await prisma.sprint.findUnique({ where: { id: sprintId } });
  if (!sprint) throw Object.assign(new Error('Sprint not found'), { statusCode: 404 });

  // Validate all taskIds belong to this sprint
  const tasks = await prisma.task.findMany({
    where: { id: { in: taskIds }, sprintId },
    select: { id: true },
  });

  if (tasks.length !== taskIds.length) {
    throw Object.assign(new Error('One or more task IDs are invalid or not in this sprint'), {
      statusCode: 400,
    });
  }

  // Update sortOrder for each task based on its position in the array
  await prisma.$transaction(
    taskIds.map((taskId, index) =>
      prisma.task.update({
        where: { id: taskId },
        data: { sortOrder: index },
      })
    )
  );
}
