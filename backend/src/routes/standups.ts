import { Router, Request, Response, NextFunction } from 'express';
import { requireAuth } from '../middleware/authMiddleware';
import { validateBody } from '../lib/validate';
import { createStandupSchema } from '../schemas/standups.schema';
import { createStandup, listStandups } from '../controllers/standupsController';
import { AuthRequest } from '../types/express';
import { prisma } from '../lib/prisma';

const router = Router();

// GET /api/v1/standups?sprintId=&userId=
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const sprintId = typeof req.query.sprintId === 'string' ? req.query.sprintId : undefined;
    const userId = typeof req.query.userId === 'string' ? req.query.userId : undefined;
    const standups = await listStandups({ sprintId, userId });
    res.json(standups);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/standups
router.post(
  '/',
  requireAuth,
  validateBody(createStandupSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dbUser = await prisma.user.findUnique({
        where: { clerkUserId: (req as AuthRequest).auth.userId },
        select: { id: true },
      });
      if (!dbUser) {
        res.status(404).json({ error: 'User not found' });
        return;
      }
      const standup = await createStandup({ ...req.body, userId: dbUser.id });
      res.status(201).json(standup);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
