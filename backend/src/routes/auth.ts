import { Router, Request, Response, NextFunction } from 'express';
import { requireAuth } from '../middleware/authMiddleware';
import { validateBody } from '../lib/validate';
import { registerSchema } from '../schemas/auth.schema';
import { registerUser, getUserByClerkId } from '../controllers/authController';
import { AuthRequest } from '../types/express';

const router = Router();

// POST /api/v1/auth/register
router.post(
  '/register',
  validateBody(registerSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { clerkUserId, email, name, track, level } = req.body;
      const user = await registerUser(clerkUserId, email, name, track, level);
      res.status(201).json(user);
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/v1/auth/login
router.post('/login', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as AuthRequest).auth;
    const user = await getUserByClerkId(userId);
    if (!user) {
      res.status(404).json({ error: 'User not found. Please register first.' });
      return;
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/auth/me
router.get('/me', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId } = (req as AuthRequest).auth;
    const user = await getUserByClerkId(userId);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json(user);
  } catch (err) {
    next(err);
  }
});

export default router;
