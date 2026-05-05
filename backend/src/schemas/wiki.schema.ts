import { z } from 'zod';

const tiptapContent = z.record(z.unknown());

export const createWikiSchema = z.object({
  projectAssignmentId: z.string().min(1),
  title: z.string().min(1),
  content: tiptapContent,
});

export const updateWikiSchema = z.object({
  title: z.string().min(1).optional(),
  content: tiptapContent.optional(),
});

export type CreateWikiInput = z.infer<typeof createWikiSchema>;
export type UpdateWikiInput = z.infer<typeof updateWikiSchema>;
