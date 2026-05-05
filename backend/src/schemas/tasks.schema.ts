import { z } from 'zod';
import { TaskStatus } from '@prisma/client';

export const createTaskSchema = z.object({
  sprintId: z.string().min(1),
  title: z.string().min(1),
  assigneeId: z.string().optional(),
  storyPoints: z.number().int().min(1).max(21).optional(),
  status: z.nativeEnum(TaskStatus).optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).optional(),
  assigneeId: z.string().nullable().optional(),
  status: z.nativeEnum(TaskStatus).optional(),
  storyPoints: z.number().int().min(1).max(21).nullable().optional(),
});

export const reorderTasksSchema = z.object({
  sprintId: z.string().min(1),
  taskIds: z.array(z.string().min(1)).min(1),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type ReorderTasksInput = z.infer<typeof reorderTasksSchema>;
