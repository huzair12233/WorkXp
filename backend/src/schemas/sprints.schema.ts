import { z } from 'zod';
import { SprintStatus } from '@prisma/client';

export const createSprintSchema = z.object({
  projectAssignmentId: z.string().min(1),
  number: z.number().int().min(1),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
});

export const updateSprintStatusSchema = z.object({
  status: z.nativeEnum(SprintStatus),
});

export type CreateSprintInput = z.infer<typeof createSprintSchema>;
export type UpdateSprintStatusInput = z.infer<typeof updateSprintStatusSchema>;
