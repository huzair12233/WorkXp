import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/authMiddleware';
import { getUserById, updateUser, getPublicProfile, getDashboardData } from '../controllers/usersController';
import { AuthRequest } from '../types/express';

const router = Router();

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  bio: z.string().max(500).optional(),
  githubUrl: z.string().url().optional().or(z.literal('')),
  linkedinUrl: z.string().url().optional().or(z.literal('')),
});

// GET /api/v1/users/me/dashboard — must be before /:id to avoid "me" being treated as an id
router.get('/me/dashboard', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as AuthRequest).auth;
    const data = await getDashboardData(userId);
    if (!data) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/users/:id — protected
router.get('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await getUserById(req.params.id);

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json(user);
  } catch (err) {
    next(err);
  }
});

// PUT /api/v1/users/:id — protected, own profile only
router.put('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const requestingUser = await import('../lib/prisma').then(({ prisma }) =>
      prisma.user.findUnique({
        where: { clerkUserId: (req as AuthRequest).auth.userId },
        select: { id: true },
      })
    );

    if (!requestingUser || requestingUser.id !== req.params.id) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid request body', details: parsed.error.flatten() });
      return;
    }

    const user = await updateUser(req.params.id, parsed.data);
    res.json(user);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/users/:id/profile — public
router.get('/:id/profile', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await getPublicProfile(req.params.id);

    if (!profile) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json(profile);
  } catch (err) {
    next(err);
  }
});

export default router;
