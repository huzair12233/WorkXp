'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/lib/api';
import AppLayout from '@/components/layout/AppLayout';
import LevelBadge from '@/components/ui/LevelBadge';
import XPProgressBar from '@/components/ui/XPProgressBar';
import ProjectCard, { NoProjectCard } from '@/components/dashboard/ProjectCard';
import TeamMembersRow from '@/components/dashboard/TeamMembersRow';
import StandupFeed from '@/components/dashboard/StandupFeed';

// ── Types ─────────────────────────────────────────────────────────────────────

interface DashboardUser {
  id: string;
  name: string;
  email: string;
  level: number;
  xp: number;
  track: string;
}

interface CurrentProject {
  id: string;
  title: string;
  level: number;
  track: string;
  assignmentId: string;
  sprintId: string | null;
  sprintNumber: number;
  sprintEndDate: string | null;
  teamId: string;
}

interface TeamMember {
  userId: string;
  name: string;
  level: number;
  track: string;
  role: string;
}

interface DashboardData {
  user: DashboardUser;
  currentProject: CurrentProject | null;
  team: { id: string; name: string; members: TeamMember[] } | null;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function SectionHeader({ title }: { title: string }) {
  return (
    <h3 className="mb-3 text-xs font-semibold uppercase tracking-widest text-gray-400">
      {title}
    </h3>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function DashboardSkeleton() {
  return (
    <AppLayout>
      <div className="p-6 space-y-6 max-w-4xl">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-gray-100" />
        <div className="h-32 animate-pulse rounded-xl bg-gray-100" />
        <div className="h-48 animate-pulse rounded-xl bg-gray-100" />
      </div>
    </AppLayout>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const router = useRouter();
  const { apiGet } = useApi();

  const { data, isLoading, isError, error } = useQuery<DashboardData>({
    queryKey: ['me'],
    queryFn: () => apiGet('/api/v1/users/me/dashboard'),
    retry: (failureCount, err) => {
      // Don't retry on 404 — user simply hasn't completed onboarding
      if ((err as Error & { status?: number }).status === 404) return false;
      return failureCount < 2;
    },
  });

  useEffect(() => {
    if (isError && (error as Error & { status?: number })?.status === 404) {
      router.replace('/onboarding' as never);
    }
  }, [isError, error, router]);

  if (isLoading) return <DashboardSkeleton />;

  if (isError) {
    const status = (error as Error & { status?: number })?.status;
    if (status === 404) {
      // Redirecting to onboarding via useEffect above — show blank while navigating
      return <DashboardSkeleton />;
    }
    return (
      <AppLayout>
        <div className="flex h-full items-center justify-center p-6">
          <p className="text-sm text-red-500">Failed to load dashboard. Please refresh.</p>
        </div>
      </AppLayout>
    );
  }

  if (!data) return <DashboardSkeleton />;

  const { user, currentProject, team } = data;
  const level = Math.min(5, Math.max(1, user.level)) as 1 | 2 | 3 | 4 | 5;

  return (
    <AppLayout>
      <div className="p-6 space-y-8 max-w-4xl">

        {/* ── Section 1 — Top bar ─────────────────────────────────────── */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            {getGreeting()}, {user.name.split(' ')[0]} 👋
          </h1>
          <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <LevelBadge level={level} className="text-sm px-3 py-1" />
            <XPProgressBar currentXP={user.xp} level={user.level} className="flex-1" />
          </div>
        </div>

        {/* ── Section 2 — Current project ─────────────────────────────── */}
        <div>
          <SectionHeader title="Current project" />
          {currentProject ? (
            <ProjectCard project={currentProject} />
          ) : (
            <NoProjectCard />
          )}
        </div>

        {/* ── Section 3 — Team members ─────────────────────────────────── */}
        {team && (
          <div>
            <SectionHeader title={`Team · ${team.name}`} />
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <TeamMembersRow members={team.members} currentUserId={user.id} />
            </div>
          </div>
        )}

        {/* ── Section 4 — Today's standups ─────────────────────────────── */}
        <div>
          <SectionHeader title="Today's standups" />
          {currentProject?.sprintId ? (
            <StandupFeed
              sprintId={currentProject.sprintId}
              currentUserId={user.id}
            />
          ) : (
            <p className="text-sm text-gray-400">
              {currentProject
                ? 'No active sprint — standups will appear here once a sprint starts.'
                : 'Join a project to post standups.'}
            </p>
          )}
        </div>

      </div>
    </AppLayout>
  );
}
