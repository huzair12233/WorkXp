import { TeamMemberRole } from '@prisma/client';
import { prisma } from '../lib/prisma';

// ─── POST /teams ──────────────────────────────────────────────────────────────

export async function createTeamWithAssignment(name: string, projectId: string) {
  return prisma.$transaction(async (tx) => {
    const project = await tx.project.findUnique({ where: { id: projectId } });
    if (!project) throw Object.assign(new Error('Project not found'), { statusCode: 404 });

    const team = await tx.team.create({
      data: {
        name,
        projectId,
        assignments: {
          create: {
            projectId,
            status: 'Active',
            startDate: new Date(),
          },
        },
      },
      include: {
        assignments: { include: { project: true } },
      },
    });

    return team;
  });
}

// ─── GET /teams/:id ───────────────────────────────────────────────────────────

export async function getTeamWithMembers(id: string) {
  return prisma.team.findUnique({
    where: { id },
    include: {
      members: {
        include: {
          user: {
            select: { id: true, name: true, level: true, track: true },
          },
        },
      },
    },
  });
}

// ─── POST /teams/:id/members ──────────────────────────────────────────────────

export async function addTeamMember(teamId: string, userId: string, role: TeamMemberRole) {
  const team = await prisma.team.findUnique({ where: { id: teamId } });
  if (!team) throw Object.assign(new Error('Team not found'), { statusCode: 404 });

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

  return prisma.teamMember.create({
    data: { teamId, userId, role },
    include: {
      user: { select: { id: true, name: true, level: true, track: true } },
    },
  });
}

// ─── DELETE /teams/:id/members/:userId ────────────────────────────────────────

export async function removeTeamMember(teamId: string, userId: string) {
  const member = await prisma.teamMember.findFirst({ where: { teamId, userId } });
  if (!member) throw Object.assign(new Error('Member not found'), { statusCode: 404 });

  return prisma.teamMember.delete({ where: { id: member.id } });
}
