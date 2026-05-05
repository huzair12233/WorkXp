'use client';

import { use } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useQuery } from '@tanstack/react-query';
import AppLayout from '@/components/layout/AppLayout';
import LevelBadge from '@/components/ui/LevelBadge';
import XPProgressBar from '@/components/ui/XPProgressBar';

// ── Types ─────────────────────────────────────────────────────────────────────

interface PublicUser {
  id: string;
  name: string;
  bio: string | null;
  level: number;
  track: string;
  xp: number;
  githubUrl: string | null;
  linkedinUrl: string | null;
  createdAt: string;
}

interface CompletedProject {
  id: string;
  title: string;
  level: number;
  durationSprints: number;
  startDate: string;
  completedAt: string;
}

interface CurrentProject {
  id: string;
  title: string;
  sprintNumber: number;
  teamSize: number;
}

interface PublicProfile {
  user: PublicUser;
  completedProjects: CompletedProject[];
  currentProject: CurrentProject | null;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const TRACK_LABELS: Record<string, string> = {
  SoftwareDev:       'Software Development',
  UIUXDesign:        'UI/UX Design',
  DataAnalysis:      'Data Analysis',
  ProductManagement: 'Product Management',
};

// Avatar background per level
const AVATAR_COLORS: Record<number, string> = {
  1: 'bg-gray-200 text-gray-700',
  2: 'bg-blue-100 text-blue-700',
  3: 'bg-teal-100 text-teal-700',
  4: 'bg-purple-100 text-purple-700',
  5: 'bg-amber-100 text-amber-700',
};

// Level colour for project cards
const PROJECT_LEVEL_COLORS: Record<number, string> = {
  1: 'bg-gray-100 text-gray-600',
  2: 'bg-blue-100 text-blue-700',
  3: 'bg-teal-100 text-teal-700',
  4: 'bg-purple-100 text-purple-700',
  5: 'bg-amber-100 text-amber-700',
};

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

// ── Helpers ───────────────────────────────────────────────────────────────────

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatMonthYear(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function projectDuration(startDate: string, completedAt: string): string {
  const diffMs = new Date(completedAt).getTime() - new Date(startDate).getTime();
  const weeks = Math.round(diffMs / (7 * 24 * 60 * 60 * 1000));
  if (weeks < 2) return '1 week';
  if (weeks < 5) return `${weeks} weeks`;
  const months = Math.round(weeks / 4.33);
  return months === 1 ? '1 month' : `${months} months`;
}

// ── Empty state illustration ──────────────────────────────────────────────────

function NoProjectsIllustration() {
  return (
    <svg
      viewBox="0 0 120 80"
      className="mx-auto mb-3 h-16 w-24 text-gray-300"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden="true"
    >
      {/* Folder outline */}
      <rect x="10" y="25" width="100" height="45" rx="4" strokeLinecap="round" />
      <path d="M10 32h100M10 25c0 0 8 0 12 0s6-7 10-7h18" strokeLinecap="round" />
      {/* Lines inside folder */}
      <line x1="28" y1="45" x2="92" y2="45" strokeLinecap="round" />
      <line x1="28" y1="54" x2="72" y2="54" strokeLinecap="round" />
    </svg>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function IdentityCard({ user }: { user: PublicUser }) {
  const avatarClass = AVATAR_COLORS[user.level] ?? AVATAR_COLORS[1];
  const trackLabel = TRACK_LABELS[user.track] ?? user.track;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        {/* Avatar */}
        <div
          className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-full text-2xl font-bold ${avatarClass}`}
        >
          {getInitials(user.name)}
        </div>

        {/* Info */}
        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
            <LevelBadge level={user.level as 1 | 2 | 3 | 4 | 5} />
          </div>

          <p className="mt-0.5 text-sm text-gray-500">{trackLabel}</p>

          {user.bio && (
            <p className="mt-2 text-sm text-gray-600 leading-relaxed max-w-prose">{user.bio}</p>
          )}

          <p className="mt-2 text-xs text-gray-400">
            Member since {formatMonthYear(user.createdAt)}
          </p>

          {/* XP bar */}
          <div className="mt-4 max-w-xs">
            <XPProgressBar currentXP={user.xp} level={user.level} />
          </div>

          {/* Social links */}
          {(user.githubUrl || user.linkedinUrl) && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {user.githubUrl && (
                <a
                  href={user.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 transition-colors hover:border-gray-300 hover:bg-gray-50"
                >
                  <GitHubIcon />
                  GitHub
                </a>
              )}
              {user.linkedinUrl && (
                <a
                  href={user.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-600 transition-colors hover:border-blue-300 hover:bg-blue-50"
                >
                  <LinkedInIcon />
                  LinkedIn
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CompletedProjectCard({ project }: { project: CompletedProject }) {
  const lvl = Math.max(1, Math.min(5, project.level));
  const colorClass = PROJECT_LEVEL_COLORS[lvl] ?? PROJECT_LEVEL_COLORS[1];

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold text-gray-900 leading-snug">{project.title}</h3>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${colorClass}`}
        >
          Lv.{project.level}
        </span>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-400">
        <span className="flex items-center gap-1">
          <ClockIcon />
          {projectDuration(project.startDate, project.completedAt)}
        </span>
        <span className="flex items-center gap-1">
          <CheckIcon />
          Completed {formatDate(project.completedAt)}
        </span>
      </div>
    </div>
  );
}

function CurrentProjectCard({ project }: { project: CurrentProject }) {
  return (
    <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 shadow-sm">
      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-teal-500">
        Currently working on
      </p>
      <h3 className="text-base font-bold text-gray-900">{project.title}</h3>
      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <SprintIcon />
          Sprint {project.sprintNumber}
        </span>
        <span className="flex items-center gap-1">
          <TeamIcon />
          {project.teamSize} team member{project.teamSize !== 1 ? 's' : ''}
        </span>
      </div>
    </div>
  );
}

// ── Icon components ───────────────────────────────────────────────────────────

function GitHubIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" strokeWidth={2} />
      <path d="M12 7v5l3 3" strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  );
}

function SprintIcon() {
  return (
    <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
}

function TeamIcon() {
  return (
    <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          <div className="h-20 w-20 rounded-full bg-gray-200 animate-pulse" />
          <div className="flex-1 space-y-3">
            <div className="h-6 w-48 rounded bg-gray-200 animate-pulse" />
            <div className="h-4 w-32 rounded bg-gray-100 animate-pulse" />
            <div className="h-4 w-64 rounded bg-gray-100 animate-pulse" />
            <div className="h-2 w-48 rounded-full bg-gray-100 animate-pulse mt-2" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {[1, 2].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-gray-100 animate-pulse" />
        ))}
      </div>
    </div>
  );
}

// ── Profile content ───────────────────────────────────────────────────────────

function ProfileContent({ userId }: { userId: string }) {
  const {
    data: profile,
    isLoading,
    isError,
  } = useQuery<PublicProfile>({
    queryKey: ['profile', userId],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/v1/users/${userId}/profile`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? 'User not found');
      }
      return res.json();
    },
    retry: false,
    staleTime: 2 * 60 * 1000,
  });

  if (isLoading) return <ProfileSkeleton />;

  if (isError || !profile) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 py-16 text-center">
        <p className="text-sm font-medium text-gray-500">Profile not found</p>
        <p className="mt-1 text-xs text-gray-400">
          This user may not exist or their profile is unavailable.
        </p>
      </div>
    );
  }

  const { user, completedProjects, currentProject } = profile;

  return (
    <div className="space-y-6">
      {/* Identity */}
      <IdentityCard user={user} />

      {/* Current project */}
      {currentProject && <CurrentProjectCard project={currentProject} />}

      {/* Completed projects */}
      <section>
        <div className="mb-3 flex items-center gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400">
            Completed Projects
          </h2>
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-500">
            {completedProjects.length}
          </span>
        </div>

        {completedProjects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-200 py-10 text-center">
            <NoProjectsIllustration />
            <p className="text-sm text-gray-400">No completed projects yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {completedProjects.map((p) => (
              <CompletedProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function ProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = use(params);
  const { isSignedIn, isLoaded } = useAuth();

  // While Clerk is loading, render the plain layout to avoid flash
  const content = (
    <div className="p-6 max-w-2xl">
      {!isLoaded ? <ProfileSkeleton /> : <ProfileContent userId={userId} />}
    </div>
  );

  if (isSignedIn) {
    return <AppLayout>{content}</AppLayout>;
  }

  // Public / unauthenticated layout
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Minimal nav bar */}
      <header className="border-b border-gray-200 bg-white px-6 py-3">
        <span className="text-sm font-bold tracking-tight text-gray-900">
          Work<span className="text-indigo-600">XP</span>
        </span>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8">{content}</main>
    </div>
  );
}
