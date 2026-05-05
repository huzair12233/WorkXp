import { Router, Request, Response, NextFunction } from 'express';
import { requireAuth } from '../middleware/authMiddleware';
import { validateBody } from '../lib/validate';
import { createTeamSchema, addMemberSchema } from '../schemas/teams.schema';
import {
  createTeamWithAssignment,
  getTeamWithMembers,
  addTeamMember,
  removeTeamMember,
} from '../controllers/teamsController';

const router = Router();

// POST /api/v1/teams
router.post(
  '/',
  requireAuth,
  validateBody(createTeamSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const team = await createTeamWithAssignment(req.body.name, req.body.projectId);
      res.status(201).json(team);
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/v1/teams/:id
router.get('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const team = await getTeamWithMembers(req.params.id);
    if (!team) {
      res.status(404).json({ error: 'Team not found' });
      return;
    }
    res.json({
      ...team,
      members: team.members.map((m) => ({
        userId: m.userId,
        name: m.user.name,
        level: m.user.level,
        track: m.user.track,
        role: m.role,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/teams/:id/members
router.post(
  '/:id/members',
  requireAuth,
  validateBody(addMemberSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const member = await addTeamMember(req.params.id, req.body.userId, req.body.role);
      res.status(201).json({
        userId: member.userId,
        name: member.user.name,
        level: member.user.level,
        track: member.user.track,
        role: member.role,
      });
    } catch (err) {
      next(err);
    }
  }
);

// DELETE /api/v1/teams/:id/members/:userId
router.delete(
  '/:id/members/:userId',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      await removeTeamMember(req.params.id, req.params.userId);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
);

export default router;
