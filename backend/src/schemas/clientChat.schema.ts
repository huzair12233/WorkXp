import { z } from 'zod';

export const clientChatSchema = z.object({
  projectAssignmentId: z.string().min(1),
  message: z.string().min(1).max(2000).trim(),
});

export type ClientChatInput = z.infer<typeof clientChatSchema>;

export const feedbackSchema = z.object({
  projectAssignmentId: z.string().min(1),
  sprintId: z.string().min(1),
});

export type FeedbackInput = z.infer<typeof feedbackSchema>;
