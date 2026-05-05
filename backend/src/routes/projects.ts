import { Router, Request, Response, NextFunction } from 'express';
import { Track } from '@prisma/client';
import { requireAuth } from '../middleware/authMiddleware';
import { requireAdmin } from '../middleware/requireAdmin';
import { validateBody } from '../lib/validate';
import { createProjectSchema } from '../schemas/projects.schema';
import { listProjects, getProjectById, createProject } from '../controllers/projectsController';

const router = Router();

// GET /api/v1/projects
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const level = req.query.level ? Number(req.query.level) : undefined;
    const track = req.query.track as Track | undefined;

    if (track && !Object.values(Track).includes(track)) {
      res.status(400).json({
        error: `Invalid track. Must be one of: ${Object.values(Track).join(', ')}`,
      });
      return;
    }

    const projects = await listProjects({ level, track });
    res.json(projects);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/projects/:id
router.get('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const project = await getProjectById(req.params.id);
    if (!project) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    res.json(project);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/projects — admin only
router.post(
  '/',
  requireAdmin,
  validateBody(createProjectSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const project = await createProject(req.body);
      res.status(201).json(project);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
