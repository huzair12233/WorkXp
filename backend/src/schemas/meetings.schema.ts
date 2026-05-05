import { z } from 'zod';
import { MeetingType } from '@prisma/client';

export const createMeetingSchema = z.object({
  projectAssignmentId: z.string().min(1),
  scheduledAt: z.coerce.date(),
  type: z.nativeEnum(MeetingType),
  durationMinutes: z.number().int().min(5).max(480).default(30),
});

export type CreateMeetingInput = z.infer<typeof createMeetingSchema>;
