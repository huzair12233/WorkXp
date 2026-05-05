import { z } from 'zod';

export const createStandupSchema = z.object({
  sprintId: z.string().min(1),
  done: z.string().min(1),
  doing: z.string().min(1),
  blocked: z.string().optional(),
});

export type CreateStandupInput = z.infer<typeof createStandupSchema>;
