import { Track } from '@prisma/client';
import { prisma } from '../lib/prisma';

const PROJECT_SUMMARY = {
  id: true,
  title: true,
  level: true,
  track: true,
  description: true,
  durationSprints: true,
} as const;

const PROJECT_FULL = {
  ...PROJECT_SUMMARY,
  clientBrief: true,
  technicalRequirements: true,
  acceptanceCriteria: true,
  createdAt: true,
} as const;

// ─── GET /projects ─────────────────────────────────────────────────────────────

export async function listProjects(filters: { level?: number; track?: Track }) {
  return prisma.project.findMany({
    where: {
      ...(filters.level !== undefined && { level: filters.level }),
      ...(filters.track !== undefined && { track: filters.track }),
    },
    select: PROJECT_SUMMARY,
    orderBy: [{ level: 'asc' }, { title: 'asc' }],
  });
}

// ─── GET /projects/:id ────────────────────────────────────────────────────────

export async function getProjectById(id: string) {
  return prisma.project.findUnique({
    where: { id },
    select: PROJECT_FULL,
  });
}

// ─── POST /projects ───────────────────────────────────────────────────────────

export interface CreateProjectInput {
  title: string;
  level: number;
  track: Track;
  description: string;
  durationSprints: number;
  clientBrief?: string;
  technicalRequirements?: string;
  acceptanceCriteria?: string;
}

export async function createProject(data: CreateProjectInput) {
  return prisma.project.create({
    data,
    select: PROJECT_FULL,
  });
}
