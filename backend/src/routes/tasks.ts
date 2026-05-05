import { Router, Request, Response, NextFunction } from 'express';
import { requireAuth } from '../middleware/authMiddleware';
import { validateBody } from '../lib/validate';
import { createTaskSchema, updateTaskSchema, reorderTasksSchema } from '../schemas/tasks.schema';
import {
  listTasksBySprint,
  createTask,
  updateTask,
  deleteTask,
  reorderTasks,
} from '../controllers/tasksController';

const router = Router();

// GET /api/v1/tasks?sprintId=
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { sprintId } = req.query;
    if (!sprintId || typeof sprintId !== 'string') {
      res.status(400).json({ error: 'sprintId query param is required' });
      return;
    }
    const grouped = await listTasksBySprint(sprintId);
    res.json(grouped);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/tasks/reorder — before /:id to avoid collision
router.patch(
  '/reorder',
  requireAuth,
  validateBody(reorderTasksSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await reorderTasks(req.body.sprintId, req.body.taskIds);
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/v1/tasks
router.post(
  '/',
  requireAuth,
  validateBody(createTaskSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await createTask(req.body);
      res.status(201).json(task);
    } catch (err) {
      next(err);
    }
  }
);

// PUT /api/v1/tasks/:id
router.put(
  '/:id',
  requireAuth,
  validateBody(updateTaskSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const task = await updateTask(req.params.id, req.body);
      res.json(task);
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/v1/tasks/:id
router.delete('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await deleteTask(req.params.id);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
