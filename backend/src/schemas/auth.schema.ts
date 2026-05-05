import { z } from 'zod';
import { Track } from '@prisma/client';

export const registerSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
  clerkUserId: z.string().min(1),
  track: z.nativeEnum(Track),
  level: z.number().int().min(1).max(5).default(1),
});

export const loginSchema = z.object({
  // Login is token-based via Clerk — no body fields required.
  // Schema kept for symmetry and future extension (e.g. device info).
});

export type RegisterInput = z.infer<typeof registerSchema>;
