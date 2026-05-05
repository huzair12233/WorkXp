import { Router } from 'express';
import healthRouter from './health';
import authRouter from './auth';
import usersRouter from './users';
import projectsRouter from './projects';
import teamsRouter from './teams';
import sprintsRouter from './sprints';
import tasksRouter from './tasks';
import standupsRouter from './standups';
import wikiRouter from './wiki';
import meetingsRouter from './meetings';
import clientChatRouter from './clientChat';

export const router = Router();

router.use('/health', healthRouter);
router.use('/auth', authRouter);
router.use('/users', usersRouter);
router.use('/projects', projectsRouter);
router.use('/teams', teamsRouter);
router.use('/sprints', sprintsRouter);
router.use('/tasks', tasksRouter);
router.use('/standups', standupsRouter);
router.use('/wiki', wikiRouter);
router.use('/meetings', meetingsRouter);
router.use('/client-chat', clientChatRouter);
