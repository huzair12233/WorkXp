import { z } from 'zod';
import { TeamMemberRole } from '@prisma/client';

export const createTeamSchema = z.object({
  name: z.string().min(1),
  projectId: z.string().min(1),
});

export const addMemberSchema = z.object({
  userId: z.string().min(1),
  role: z.nativeEnum(TeamMemberRole),
});

export type CreateTeamInput = z.infer<typeof createTeamSchema>;
export type AddMemberInput = z.infer<typeof addMemberSchema>;
