import { Router, Request, Response, NextFunction } from 'express';
import { rateLimit } from 'express-rate-limit';
import { requireAuth } from '../middleware/authMiddleware';
import { validateBody } from '../lib/validate';
import { clientChatSchema, feedbackSchema } from '../schemas/clientChat.schema';
import {
  clientChat,
  generateSprintFeedback,
  getSprintFeedback,
} from '../controllers/clientChatController';
import { AuthRequest } from '../types/express';

const router = Router();

// 30 requests per 15 minutes — tighter than the global limiter
const clientChatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Rate limit exceeded for AI chat.' },
});

// 10 feedback generations per 15 minutes
const feedbackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Rate limit exceeded for feedback generation.' },
});

// POST /api/v1/client-chat
router.post(
  '/',
  clientChatLimiter,
  requireAuth,
  validateBody(clientChatSchema),
  (req: Request, res: Response, next: NextFunction) => {
    clientChat(req as AuthRequest, res, next);
  }
);

// POST /api/v1/client-chat/feedback
router.post(
  '/feedback',
  feedbackLimiter,
  requireAuth,
  validateBody(feedbackSchema),
  (req: Request, res: Response, next: NextFunction) => {
    generateSprintFeedback(req as AuthRequest, res, next);
  }
);

// GET /api/v1/client-chat/feedback?sprintId=
router.get(
  '/feedback',
  requireAuth,
  (req: Request, res: Response, next: NextFunction) => {
    getSprintFeedback(req as AuthRequest, res, next);
  }
);

export default router;
