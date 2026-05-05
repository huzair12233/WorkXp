import { z } from 'zod';
import { Track } from '@prisma/client';

export const createProjectSchema = z.object({
  title: z.string().min(1),
  level: z.number().int().min(1).max(5),
  track: z.nativeEnum(Track),
  description: z.string().min(1),
  durationSprints: z.number().int().min(1),
  clientBrief: z.string().optional(),
  technicalRequirements: z.string().optional(),
  acceptanceCriteria: z.string().optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
