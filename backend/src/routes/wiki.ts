import { Router, Request, Response, NextFunction } from 'express';
import { requireAuth } from '../middleware/authMiddleware';
import { validateBody } from '../lib/validate';
import { createWikiSchema, updateWikiSchema } from '../schemas/wiki.schema';
import {
  listWikiPages,
  getWikiPage,
  createWikiPage,
  updateWikiPage,
  deleteWikiPage,
} from '../controllers/wikiController';

const router = Router();

// GET /api/v1/wiki?projectAssignmentId=
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { projectAssignmentId } = req.query;
    if (!projectAssignmentId || typeof projectAssignmentId !== 'string') {
      res.status(400).json({ error: 'projectAssignmentId query param is required' });
      return;
    }
    const pages = await listWikiPages(projectAssignmentId);
    res.json(pages);
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/wiki/:id
router.get('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = await getWikiPage(req.params.id);
    if (!page) {
      res.status(404).json({ error: 'Wiki page not found' });
      return;
    }
    res.json(page);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/wiki
router.post(
  '/',
  requireAuth,
  validateBody(createWikiSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = await createWikiPage(req.body);
      res.status(201).json(page);
    } catch (err) {
      next(err);
    }
  }
);

// PUT /api/v1/wiki/:id
router.put(
  '/:id',
  requireAuth,
  validateBody(updateWikiSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = await updateWikiPage(req.params.id, req.body);
      res.json(page);
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/v1/wiki/:id
router.delete('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await deleteWikiPage(req.params.id);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
