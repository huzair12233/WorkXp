'use client';

import Link from 'next/link';
import LevelBadge from '@/components/ui/LevelBadge';
import SprintCountdown from '@/components/ui/SprintCountdown';

const TRACK_LABELS: Record<string, string> = {
  SoftwareDev: 'Software Dev',
  UIUXDesign: 'UI / UX Design',
  DataAnalysis: 'Data Analysis',
  ProductManagement: 'Product Management',
};

interface ProjectCardProps {
  project: {
    id: string;
    title: string;
    level: number;
    track: string;
    sprintId: string | null;
    sprintNumber: number;
    sprintEndDate: string | null;
  };
}

export default function ProjectCard({ project }: ProjectCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">
            Current project
          </p>
          <h2 className="text-lg font-semibold text-gray-900 leading-tight">{project.title}</h2>
        </div>
        <LevelBadge level={Math.min(5, Math.max(1, project.level)) as 1 | 2 | 3 | 4 | 5} />
      </div>

      <div className="mb-4 flex flex-wrap gap-3 text-sm text-gray-600">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium">
          {TRACK_LABELS[project.track] ?? project.track}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">
          Sprint {project.sprintNumber}
        </span>
      </div>

      {project.sprintEndDate ? (
        <SprintCountdown endDate={project.sprintEndDate} className="mb-4 block" />
      ) : (
        <p className="mb-4 text-sm text-gray-400">No active sprint</p>
      )}

      {project.sprintId ? (
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        <Link
          href={`/sprint/${project.sprintId}` as any}
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-700"
        >
          Go to sprint →
        </Link>
      ) : (
        <span className="text-sm text-gray-400">Sprint not started</span>
      )}
    </div>
  );
}

export function NoProjectCard() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-white p-8 text-center">
      <p className="mb-1 text-base font-medium text-gray-700">No active project</p>
      <p className="mb-4 text-sm text-gray-400">
        Browse available projects and join a team to get started.
      </p>
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      <Link
        href={'/projects' as any}
        className="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-700"
      >
        Browse projects
      </Link>
    </div>
  );
}
