'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useApi } from '@/lib/api';
import AppLayout from '@/components/layout/AppLayout';
import ScheduleMeetingModal from '@/components/modals/ScheduleMeetingModal';
import VideoRoom from '@/components/meetings/VideoRoom';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Meeting {
  id: string;
  roomUrl: string;
  scheduledAt: string;
  type: string;
  projectAssignmentId: string;
  isUpcoming: boolean;
}

interface DashboardData {
  user: { id: string; name: string; level: number; xp: number; track: string };
  currentProject: {
    projectAssignmentId: string;
    title: string;
    sprintId: string | null;
  } | null;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const TYPE_LABELS: Record<string, string> = {
  SprintKickoff: 'Sprint Kickoff',
  ClientMeeting: 'Client Meeting',
  Standup:       'Standup',
  MentorSession: 'Mentor Session',
  DemoDay:       'Demo Day',
};

const TYPE_COLORS: Record<string, string> = {
  SprintKickoff: 'bg-teal-100 text-teal-700',
  ClientMeeting: 'bg-blue-100 text-blue-700',
  Standup:       'bg-gray-100 text-gray-600',
  MentorSession: 'bg-purple-100 text-purple-700',
  DemoDay:       'bg-amber-100 text-amber-700',
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    weekday: 'short',
    month:   'short',
    day:     'numeric',
    hour:    '2-digit',
    minute:  '2-digit',
  });
}

function formatTimeFromNow(iso: string): string {
  const diffMs = new Date(iso).getTime() - Date.now();
  const totalMins = Math.round(diffMs / 60_000);
  if (totalMins < 0) return 'in the past';
  if (totalMins < 60) return `in ${totalMins}m`;
  const hours = Math.floor(totalMins / 60);
  if (hours < 24) return `in ${hours}h`;
  return `in ${Math.floor(hours / 24)}d`;
}

// ── Meeting card ──────────────────────────────────────────────────────────────

interface MeetingCardProps {
  meeting: Meeting;
  onJoin: (roomUrl: string) => void;
}

function MeetingCard({ meeting, onJoin }: MeetingCardProps) {
  const label = TYPE_LABELS[meeting.type] ?? meeting.type;
  const colorClass = TYPE_COLORS[meeting.type] ?? 'bg-gray-100 text-gray-600';
  const isNow =
    meeting.isUpcoming &&
    Math.abs(new Date(meeting.scheduledAt).getTime() - Date.now()) < 15 * 60 * 1000;

  return (
    <div
      className={[
        'flex items-center justify-between gap-4 rounded-xl border bg-white p-4 shadow-sm',
        isNow ? 'border-teal-300 ring-1 ring-teal-300' : 'border-gray-200',
      ].join(' ')}
    >
      {/* Left */}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${colorClass}`}>
            {label}
          </span>
          {isNow && (
            <span className="flex items-center gap-1 rounded-full bg-teal-600 px-2.5 py-0.5 text-xs font-semibold text-white">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
              </span>
              Starting now
            </span>
          )}
        </div>

        <p className="text-sm font-medium text-gray-900">{formatDateTime(meeting.scheduledAt)}</p>

        {meeting.isUpcoming && (
          <p className="text-xs text-gray-400">{formatTimeFromNow(meeting.scheduledAt)}</p>
        )}
      </div>

      {/* Join button */}
      {meeting.isUpcoming && (
        <button
          onClick={() => onJoin(meeting.roomUrl)}
          className={[
            'shrink-0 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors',
            isNow
              ? 'bg-teal-600 hover:bg-teal-700 shadow-md'
              : 'bg-indigo-600 hover:bg-indigo-700',
          ].join(' ')}
        >
          Join
        </button>
      )}

      {/* Past meeting replay placeholder */}
      {!meeting.isUpcoming && (
        <a
          href={meeting.roomUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-lg border border-gray-200 px-4 py-2 text-xs font-medium text-gray-500 transition-colors hover:bg-gray-50"
        >
          Room link ↗
        </a>
      )}
    </div>
  );
}

// ── Section header ────────────────────────────────────────────────────────────

function SectionHeader({ title, count }: { title: string; count: number }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400">{title}</h2>
      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-500">
        {count}
      </span>
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptySection({ label }: { label: string }) {
  return (
    <p className="rounded-xl border border-dashed border-gray-200 py-6 text-center text-sm text-gray-400">
      {label}
    </p>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function MeetingsPage() {
  const { apiGet } = useApi();
  const queryClient = useQueryClient();

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [activeRoomUrl, setActiveRoomUrl] = useState<string | null>(null);

  // Get current project assignment ID from cached dashboard data
  const { data: me } = useQuery<DashboardData>({
    queryKey: ['me'],
    queryFn: () => apiGet('/api/v1/users/me/dashboard'),
    staleTime: 5 * 60 * 1000,
  });

  const projectAssignmentId = me?.currentProject?.projectAssignmentId ?? null;

  const {
    data: meetings = [],
    isLoading,
    isError,
  } = useQuery<Meeting[]>({
    queryKey: ['meetings', projectAssignmentId],
    queryFn: () =>
      apiGet(`/api/v1/meetings?projectAssignmentId=${projectAssignmentId}`),
    enabled: !!projectAssignmentId,
  });

  // Sort and split
  const upcoming = [...meetings]
    .filter((m) => m.isUpcoming)
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());

  const past = [...meetings]
    .filter((m) => !m.isUpcoming)
    .sort((a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime())
    .slice(0, 5);

  // ── Full-screen video overlay ────────────────────────────────────────────────

  if (activeRoomUrl) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-black">
        {/* Top bar */}
        <div className="flex items-center gap-3 bg-black/80 px-4 py-2 backdrop-blur-sm">
          <button
            onClick={() => setActiveRoomUrl(null)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-white/10"
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to meetings
          </button>
          <span className="text-xs text-white/50">
            WorkXP · Video meeting
          </span>
        </div>

        {/* Video room */}
        <div className="flex-1 overflow-hidden">
          <VideoRoom
            roomUrl={activeRoomUrl}
            onLeave={() => setActiveRoomUrl(null)}
          />
        </div>
      </div>
    );
  }

  // ── Meetings list ────────────────────────────────────────────────────────────

  return (
    <AppLayout>
      <div className="p-6 max-w-2xl space-y-8">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Meetings</h1>
            <p className="mt-0.5 text-sm text-gray-400">
              Video rooms are powered by Daily.co
            </p>
          </div>

          <button
            onClick={() => setScheduleOpen(true)}
            disabled={!projectAssignmentId}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Schedule meeting
          </button>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl bg-gray-100" />
            ))}
          </div>
        )}

        {/* Error */}
        {isError && (
          <p className="text-sm text-red-500">Failed to load meetings. Please refresh.</p>
        )}

        {/* No project */}
        {!isLoading && !projectAssignmentId && (
          <p className="text-sm text-gray-400">
            Join a project to schedule and attend meetings.
          </p>
        )}

        {/* Content */}
        {!isLoading && !isError && projectAssignmentId && (
          <>
            {/* Upcoming */}
            <section>
              <SectionHeader title="Upcoming" count={upcoming.length} />
              {upcoming.length === 0 ? (
                <EmptySection label="No upcoming meetings — schedule one above." />
              ) : (
                <div className="space-y-3">
                  {upcoming.map((m) => (
                    <MeetingCard
                      key={m.id}
                      meeting={m}
                      onJoin={setActiveRoomUrl}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Past */}
            <section>
              <SectionHeader title="Past" count={past.length} />
              {past.length === 0 ? (
                <EmptySection label="No past meetings yet." />
              ) : (
                <div className="space-y-3">
                  {past.map((m) => (
                    <MeetingCard
                      key={m.id}
                      meeting={m}
                      onJoin={setActiveRoomUrl}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

      </div>

      {/* Schedule modal */}
      {projectAssignmentId && (
        <ScheduleMeetingModal
          projectAssignmentId={projectAssignmentId}
          isOpen={scheduleOpen}
          onClose={() => setScheduleOpen(false)}
          onCreated={() => {
            queryClient.invalidateQueries({ queryKey: ['meetings', projectAssignmentId] });
          }}
        />
      )}
    </AppLayout>
  );
}
