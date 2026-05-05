import { Router, Request, Response, NextFunction } from 'express';
import { requireAuth } from '../middleware/authMiddleware';
import { validateBody } from '../lib/validate';
import { createSprintSchema, updateSprintStatusSchema } from '../schemas/sprints.schema';
import {
  createSprint,
  getSprintDetail,
  updateSprintStatus,
  listSprints,
} from '../controllers/sprintsController';

const router = Router();

// GET /api/v1/sprints?projectAssignmentId=
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectAssignmentId } = req.query;
    if (!projectAssignmentId || typeof projectAssignmentId !== 'string') {
      res.status(400).json({ error: 'projectAssignmentId query param is required' });
      return;
    }
    const sprints = await listSprints(projectAssignmentId);
    res.json(sprints);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/sprints
router.post(
  '/',
  requireAuth,
  validateBody(createSprintSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const sprint = await createSprint(req.body);
      res.status(201).json(sprint);
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/sprints/:id
router.get('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const sprint = await getSprintDetail(req.params.id);
    if (!sprint) {
      res.status(404).json({ error: 'Sprint not found' });
      return;
    }
    res.json(sprint);
  } catch (err) {
    next(err);
  }
});

// PUT /api/v1/sprints/:id/status
router.put(
  '/:id/status',
  requireAuth,
  validateBody(updateSprintStatusSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const sprint = await updateSprintStatus(req.params.id, req.body.status);
      res.json(sprint);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
