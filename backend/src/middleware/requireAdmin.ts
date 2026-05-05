import { Request, Response, NextFunction } from 'express';
import { requireAuth } from './authMiddleware';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../types/express';

export async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  // First verify the Clerk token
  await new Promise<void>((resolve) => requireAuth(req, res, () => resolve()));

  // If requireAuth already responded (401), stop here
  if (res.headersSent) return;

  const user = await prisma.user.findUnique({
    where: { clerkUserId: (req as AuthRequest).auth.userId },
    select: { role: true },
  });

  if (user?.role !== 'admin') {
    res.status(403).json({ error: 'Forbidden: admin only' });
    return;
  }

  next();
}
