import { Track } from '@prisma/client';
import { prisma } from '../lib/prisma';

export async function registerUser(
  clerkUserId: string,
  email: string,
  name: string,
  track: Track,
  level: number = 1
) {
  // Idempotent — return existing user if already registered
  const existing = await prisma.user.findFirst({
    where: { OR: [{ clerkUserId }, { email }] },
  });

  if (existing) return existing;

  return prisma.user.create({
    data: { clerkUserId, email, name, track, level },
  });
}

export async function getUserByClerkId(clerkUserId: string) {
  return prisma.user.findUnique({
    where: { clerkUserId },
  });
}
