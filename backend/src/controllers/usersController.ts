import { prisma } from '../lib/prisma';

// ─── GET /users/me/dashboard ──────────────────────────────────────────────────

export async function getDashboardData(clerkUserId: string) {
  const user = await prisma.user.findUnique({
    where: { clerkUserId },
    select: { id: true, name: true, email: true, level: true, xp: true, track: true },
  });
  if (!user) return null;

  const membership = await prisma.teamMember.findFirst({
    where: { userId: user.id },
    include: {
      team: {
        include: {
          members: {
            include: {
              user: { select: { id: true, name: true, level: true, track: true } },
            },
          },
          assignments: {
            where: { status: 'Active' },
            take: 1,
            include: {
              project: { select: { id: true, title: true, level: true, track: true } },
              sprints: {
                where: { status: 'Active' },
                orderBy: { number: 'desc' },
                take: 1,
              },
            },
          },
        },
      },
    },
  });

  let currentProject = null;
  let team = null;

  if (membership) {
    team = {
      id: membership.team.id,
      name: membership.team.name,
      members: membership.team.members.map((m) => ({
        userId: m.userId,
        name: m.user.name,
        level: m.user.level,
        track: m.user.track,
        role: m.role,
      })),
    };

    const activeAssignment = membership.team.assignments[0];
    if (activeAssignment) {
      const activeSprint = activeAssignment.sprints[0];
      currentProject = {
        id: activeAssignment.project.id,
        title: activeAssignment.project.title,
        level: activeAssignment.project.level,
        track: activeAssignment.project.track,
        assignmentId: activeAssignment.id,
        sprintId: activeSprint?.id ?? null,
        sprintNumber: activeSprint?.number ?? 1,
        sprintEndDate: activeSprint?.endDate?.toISOString() ?? null,
        teamId: membership.teamId,
      };
    }
  }

  return { user, currentProject, team };
}

// ─── GET /users/:id ───────────────────────────────────────────────────────────

export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      bio: true,
      githubUrl: true,
      linkedinUrl: true,
      level: true,
      track: true,
      xp: true,
      createdAt: true,
    },
  });
}

// ─── PUT /users/:id ───────────────────────────────────────────────────────────

export async function updateUser(
  id: string,
  data: { name?: string; bio?: string; githubUrl?: string; linkedinUrl?: string },
) {
  return prisma.user.update({
    where: { id },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      bio: true,
      githubUrl: true,
      linkedinUrl: true,
      level: true,
      track: true,
      xp: true,
      createdAt: true,
    },
  });
}

// ─── GET /users/:id/profile (public) ─────────────────────────────────────────

export async function getPublicProfile(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      bio: true,
      level: true,
      track: true,
      xp: true,
      githubUrl: true,
      linkedinUrl: true,
      createdAt: true,
    },
  });

  if (!user) return null;

  // All assignments for teams this user belongs to
  const memberships = await prisma.teamMember.findMany({
    where: { userId: id },
    include: {
      team: {
        include: {
          members: { select: { id: true } },
          assignments: {
            include: {
              project: { select: { id: true, title: true, level: true, durationSprints: true } },
              sprints: {
                orderBy: { number: 'desc' },
                take: 1,
              },
            },
          },
        },
      },
    },
  });

  const completedProjects: {
    id: string;
    title: string;
    level: number;
    durationSprints: number;
    startDate: Date;
    completedAt: Date;
  }[] = [];
  let currentProject: {
    id: string;
    title: string;
    sprintNumber: number;
    teamSize: number;
  } | null = null;
  const teamHistory: { teamId: string; role: string; projectTitle: string }[] = [];

  for (const membership of memberships) {
    for (const assignment of membership.team.assignments) {
      teamHistory.push({
        teamId: membership.teamId,
        role: membership.role,
        projectTitle: assignment.project.title,
      });

      if (assignment.status === 'Completed' && assignment.endDate) {
        completedProjects.push({
          id: assignment.project.id,
          title: assignment.project.title,
          level: assignment.project.level,
          durationSprints: assignment.project.durationSprints,
          startDate: assignment.startDate,
          completedAt: assignment.endDate,
        });
      }

      if (assignment.status === 'Active' && !currentProject) {
        const latestSprint = assignment.sprints[0];
        currentProject = {
          id: assignment.project.id,
          title: assignment.project.title,
          sprintNumber: latestSprint?.number ?? 1,
          teamSize: membership.team.members.length,
        };
      }
    }
  }

  // Sort completed projects newest first
  completedProjects.sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime());

  return { user, completedProjects, currentProject, teamHistory };
}
