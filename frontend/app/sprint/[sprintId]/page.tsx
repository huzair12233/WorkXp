'use client';

import { use, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useApi } from '@/lib/api';
import AppLayout from '@/components/layout/AppLayout';
import SprintCountdown from '@/components/ui/SprintCountdown';
import LevelBadge from '@/components/ui/LevelBadge';
import KanbanBoard from '@/components/kanban/KanbanBoard';
import StandupModal from '@/components/modals/StandupModal';
import VideoRoomModal from '@/components/modals/VideoRoomModal';

// ── Types ─────────────────────────────────────────────────────────────────────

type SprintStatus = 'Planning' | 'Active' | 'Review' | 'Done';

interface StandupEntry {
  id: string;
  userId: string;
  userName: string;
  done: string;
  doing: string;
  blocked: string | null;
  createdAt: string;
}

interface TeamMember {
  userId: string;
  name: string;
  level: number;
  track: string;
  role: string;
}

interface SprintDetail {
  id: string;
  number: number;
  status: SprintStatus;
  startDate: string;
  endDate: string;
  projectAssignmentId: string;
  projectTitle: string;
  daysRemaining: number;
  standups: StandupEntry[];
  teamMembers: TeamMember[];
}

interface DashboardUser {
  user: { id: string; name: string; level: number; xp: number; track: string };
}

interface Meeting {
  id: string;
  roomUrl: string;
  scheduledAt: string;
  type: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const STATUS_STYLES: Record<SprintStatus, string> = {
  Planning: 'bg-gray-100 text-gray-600',
  Active:   'bg-blue-100 text-blue-700',
  Review:   'bg-amber-100 text-amber-700',
  Done:     'bg-green-100 text-green-700',
};

const AVATAR_PALETTE = [
  'bg-teal-100 text-teal-700',
  'bg-blue-100 text-blue-700',
  'bg-purple-100 text-purple-700',
  'bg-amber-100 text-amber-700',
  'bg-rose-100 text-rose-700',
];

function avatarColor(name: string) {
  return AVATAR_PALETTE[name.charCodeAt(0) % AVATAR_PALETTE.length];
}
function initials(name: string) {
  return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
}

// ── Burndown chart placeholder ────────────────────────────────────────────────

function BurndownPlaceholder() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
          Burndown chart
        </p>
        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-600">
          Coming in v1.1
        </span>
      </div>

      {/* Fake SVG chart */}
      <svg
        viewBox="0 0 280 120"
        className="w-full text-gray-200"
        aria-hidden="true"
      >
        {/* Grid */}
        {[0, 30, 60, 90, 120].map((y) => (
          <line key={y} x1="0" y1={y} x2="280" y2={y} stroke="currentColor" strokeWidth="0.5" />
        ))}
        {[0, 56, 112, 168, 224, 280].map((x) => (
          <line key={x} x1={x} y1="0" x2={x} y2="120" stroke="currentColor" strokeWidth="0.5" />
        ))}

        {/* Ideal burndown — straight diagonal */}
        <line
          x1="0" y1="0" x2="280" y2="120"
          stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="6 3"
        />

        {/* Actual burndown — rough path */}
        <polyline
          points="0,4 56,22 112,45 140,42 168,70 224,95 280,118"
          fill="none"
          stroke="#14b8a6"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Dots on actual line */}
        {[[0,4],[56,22],[112,45],[168,70],[224,95],[280,118]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3" fill="#14b8a6" />
        ))}
      </svg>

      <div className="mt-2 flex items-center gap-4 text-[10px] text-gray-400">
        <span className="flex items-center gap-1">
          <span className="inline-block h-px w-4 border-t border-dashed border-gray-400" /> Ideal
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-0.5 w-4 rounded bg-teal-400" /> Actual
        </span>
      </div>
    </div>
  );
}

// ── Standup mini-card ─────────────────────────────────────────────────────────

function StandupMiniCard({ standup }: { standup: StandupEntry }) {
  return (
    <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
      <div className="mb-2 flex items-center gap-2">
        <div
          className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${avatarColor(standup.userName)}`}
        >
          {initials(standup.userName)}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-gray-800">{standup.userName}</p>
          <p className="text-[10px] text-gray-400">
            {new Date(standup.createdAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
            })}
          </p>
        </div>
      </div>
      <div className="space-y-1 text-xs text-gray-600">
        <p><span className="font-medium text-gray-500">✅</span> {standup.done}</p>
        <p><span className="font-medium text-gray-500">🔨</span> {standup.doing}</p>
        {standup.blocked && (
          <p><span className="font-medium text-red-400">🚧</span> {standup.blocked}</p>
        )}
      </div>
    </div>
  );
}

// ── Toast ─────────────────────────────────────────────────────────────────────

function Toast({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border bg-white px-4 py-3 shadow-lg">
      <span className="text-sm text-gray-700">{message}</span>
      <button onClick={onDismiss} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
    </div>
  );
}

// ── Sprint page ───────────────────────────────────────────────────────────────

export default function SprintPage({ params }: { params: Promise<{ sprintId: string }> }) {
  const { sprintId } = use(params);
  const { apiGet, apiPut, apiPost } = useApi();
  const queryClient = useQueryClient();

  const [standupOpen, setStandupOpen] = useState(false);
  const [videoRoomUrl, setVideoRoomUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  }

  // ── Queries ─────────────────────────────────────────────────────────────────

  const { data: sprint, isLoading, isError } = useQuery<SprintDetail>({
    queryKey: ['sprint', sprintId],
    queryFn: () => apiGet(`/api/v1/sprints/${sprintId}`),
  });

  // Reuse cached dashboard data to get current user's DB id
  const { data: me } = useQuery<DashboardUser>({
    queryKey: ['me'],
    queryFn: () => apiGet('/api/v1/users/me/dashboard'),
  });

  // ── Derived ─────────────────────────────────────────────────────────────────

  const currentUserId = me?.user.id;

  const currentMember = sprint?.teamMembers.find((m) => m.userId === currentUserId);
  const isScrumMaster = currentMember?.role === 'ScrumMaster';
  const canMarkDone = isScrumMaster && sprint?.status !== 'Done';

  const recentStandups = (sprint?.standups ?? []).slice(0, 3);

  // ── Mutations ────────────────────────────────────────────────────────────────

  const markDoneMutation = useMutation({
    mutationFn: () => apiPut(`/api/v1/sprints/${sprintId}/status`, { status: 'Done' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sprint', sprintId] });
      queryClient.invalidateQueries({ queryKey: ['me'] });
      showToast('Sprint marked as done! XP awarded to the team 🎉');
    },
    onError: () => showToast('Failed to update sprint status.'),
  });

  const scheduleMeetingMutation = useMutation({
    mutationFn: () =>
      apiPost<Meeting>('/api/v1/meetings', {
        projectAssignmentId: sprint!.projectAssignmentId,
        scheduledAt: new Date().toISOString(),
        type: 'Standup',
        durationMinutes: 30,
      }),
    onSuccess: (meeting) => setVideoRoomUrl(meeting.roomUrl),
    onError: () => showToast('Failed to create meeting room. Check your Daily.co API key.'),
  });

  // ── Loading / error states ───────────────────────────────────────────────────

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-6 space-y-4 max-w-6xl">
          <div className="h-10 w-72 animate-pulse rounded-lg bg-gray-100" />
          <div className="h-6 w-48 animate-pulse rounded-lg bg-gray-100" />
          <div className="mt-4 h-[420px] animate-pulse rounded-xl bg-gray-100" />
        </div>
      </AppLayout>
    );
  }

  if (isError || !sprint) {
    return (
      <AppLayout>
        <div className="flex h-full items-center justify-center p-6">
          <p className="text-sm text-red-500">Sprint not found or failed to load.</p>
        </div>
      </AppLayout>
    );
  }

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <AppLayout>
      <div className="p-6 space-y-6 max-w-6xl">

        {/* ── Section 1 — Sprint header ──────────────────────────────── */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Sprint {sprint.number}
              <span className="ml-2 font-normal text-gray-400">—</span>
              <span className="ml-2">{sprint.projectTitle}</span>
            </h1>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              {/* Status badge */}
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[sprint.status]}`}
              >
                {sprint.status}
              </span>

              {/* Countdown */}
              {sprint.status !== 'Done' && (
                <SprintCountdown endDate={sprint.endDate} />
              )}

              {/* Days remaining */}
              {sprint.status !== 'Done' && (
                <span className="text-xs text-gray-400">
                  {sprint.daysRemaining}d remaining
                </span>
              )}
            </div>
          </div>

          {/* Mark sprint done — Scrum Master only */}
          {canMarkDone && (
            <button
              onClick={() => markDoneMutation.mutate()}
              disabled={markDoneMutation.isPending}
              className="inline-flex items-center gap-1.5 rounded-lg border border-green-300 bg-green-50 px-4 py-2 text-sm font-medium text-green-700 transition-colors hover:bg-green-100 disabled:opacity-40"
            >
              {markDoneMutation.isPending ? (
                'Updating…'
              ) : (
                <>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Mark sprint done
                </>
              )}
            </button>
          )}
        </div>

        {/* ── Section 2 — Main area (70/30) ─────────────────────────── */}
        <div className="grid grid-cols-[1fr_300px] gap-6 items-start">

          {/* Left — Kanban */}
          <div className="min-w-0">
            <KanbanBoard
              sprintId={sprintId}
              members={sprint.teamMembers.map((m) => ({
                userId: m.userId,
                name: m.name,
              }))}
            />
          </div>

          {/* Right — Standups + Burndown */}
          <div className="flex flex-col gap-4">

            {/* Standup panel */}
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                  Recent standups
                </p>
                <button
                  onClick={() => setStandupOpen(true)}
                  className="rounded-lg bg-teal-600 px-3 py-1 text-xs font-medium text-white transition-colors hover:bg-teal-700"
                >
                  + Post standup
                </button>
              </div>

              {recentStandups.length === 0 ? (
                <p className="text-xs text-gray-400">No standups yet this sprint.</p>
              ) : (
                <div className="space-y-2">
                  {recentStandups.map((s) => (
                    <StandupMiniCard key={s.id} standup={s} />
                  ))}
                </div>
              )}
            </div>

            {/* Burndown chart */}
            <BurndownPlaceholder />

          </div>
        </div>

        {/* ── Section 3 — Actions bar ────────────────────────────────── */}
        <div className="flex flex-wrap items-center gap-3 border-t border-gray-200 pt-4">
          {/* View wiki */}
          <a
            href={`/wiki/${sprint.projectAssignmentId}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            View wiki
          </a>

          {/* Client chat */}
          <a
            href="/client"
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            Open client chat
          </a>

          {/* Schedule meeting */}
          <button
            onClick={() => scheduleMeetingMutation.mutate()}
            disabled={scheduleMeetingMutation.isPending || !sprint.projectAssignmentId}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-100 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M15 10l4.553-2.069A1 1 0 0121 8.82v6.36a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            {scheduleMeetingMutation.isPending ? 'Creating room…' : 'Schedule meeting'}
          </button>

          {/* Team members summary */}
          <div className="ml-auto flex items-center -space-x-2">
            {sprint.teamMembers.slice(0, 5).map((m) => (
              <div
                key={m.userId}
                title={`${m.name} · ${m.role}`}
                className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[10px] font-semibold ${avatarColor(m.name)}`}
              >
                {initials(m.name)}
              </div>
            ))}
            {sprint.teamMembers.length > 5 && (
              <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-gray-100 text-[10px] font-semibold text-gray-500">
                +{sprint.teamMembers.length - 5}
              </div>
            )}
            <LevelBadge
              level={Math.min(5, Math.max(1, currentMember?.level ?? 1)) as 1|2|3|4|5}
              className="ml-3"
            />
          </div>
        </div>

      </div>

      {/* ── Modals ──────────────────────────────────────────────────── */}
      <StandupModal
        sprintId={sprintId}
        isOpen={standupOpen}
        onClose={() => setStandupOpen(false)}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['sprint', sprintId] });
          showToast('Standup posted ✓');
        }}
      />

      <VideoRoomModal
        roomUrl={videoRoomUrl}
        onClose={() => setVideoRoomUrl(null)}
      />

      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
    </AppLayout>
  );
}
