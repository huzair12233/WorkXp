import { Router, Request, Response, NextFunction } from 'express';
import { requireAuth } from '../middleware/authMiddleware';
import { validateBody } from '../lib/validate';
import { createMeetingSchema } from '../schemas/meetings.schema';
import {
  createMeeting,
  getMeetingById,
  listMeetings,
  deleteMeeting,
} from '../controllers/meetingsController';

const router = Router();

// GET /api/v1/meetings?projectAssignmentId=
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectAssignmentId } = req.query;
    if (!projectAssignmentId || typeof projectAssignmentId !== 'string') {
      res.status(400).json({ error: 'projectAssignmentId query param is required' });
      return;
    }
    const meetings = await listMeetings(projectAssignmentId);
    res.json(meetings);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/meetings/:id
router.get('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const meeting = await getMeetingById(req.params.id);
    if (!meeting) {
      res.status(404).json({ error: 'Meeting not found' });
      return;
    }
    res.json(meeting);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/meetings
router.post(
  '/',
  requireAuth,
  validateBody(createMeetingSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const meeting = await createMeeting(req.body);
      res.status(201).json(meeting);
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/v1/meetings/:id
router.delete('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await deleteMeeting(req.params.id);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
