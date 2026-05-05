'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useApi } from '@/lib/api';
import LevelBadge from '@/components/ui/LevelBadge';

// ── Types ─────────────────────────────────────────────────────────────────────

interface StandupPost {
  id: string;
  userId: string;
  userName: string;
  userLevel: number;
  sprintId: string;
  done: string;
  doing: string;
  blocked: string | null;
  createdAt: string;
}

interface StandupFeedProps {
  sprintId: string;
  currentUserId: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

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

function isToday(dateStr: string) {
  return new Date(dateStr).toDateString() === new Date().toDateString();
}

// ── StandupForm (inline) ──────────────────────────────────────────────────────

function StandupForm({ sprintId }: { sprintId: string }) {
  const { apiPost } = useApi();
  const queryClient = useQueryClient();

  const [done, setDone] = useState('');
  const [doing, setDoing] = useState('');
  const [blocked, setBlocked] = useState('');
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: () =>
      apiPost('/api/v1/standups', {
        sprintId,
        done: done.trim(),
        doing: doing.trim(),
        blocked: blocked.trim() || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['standups', sprintId] });
      setDone('');
      setDoing('');
      setBlocked('');
      setError(null);
    },
    onError: (err: Error) => {
      setError(err.message ?? 'Failed to post standup.');
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!done.trim() || !doing.trim()) return;
    mutation.mutate();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-teal-200 bg-teal-50 p-5 mb-4"
    >
      <p className="mb-3 text-sm font-semibold text-teal-800">Post today's standup</p>

      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">
            ✅ What did you complete?
          </label>
          <textarea
            value={done}
            onChange={(e) => setDone(e.target.value)}
            rows={2}
            required
            placeholder="e.g. Finished the login API endpoint"
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-teal-400 focus:outline-none focus:ring-1 focus:ring-teal-400"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">
            🔨 What are you working on today?
          </label>
          <textarea
            value={doing}
            onChange={(e) => setDoing(e.target.value)}
            rows={2}
            required
            placeholder="e.g. Working on the dashboard UI"
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-teal-400 focus:outline-none focus:ring-1 focus:ring-teal-400"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">
            🚧 Any blockers? <span className="text-gray-400">(optional)</span>
          </label>
          <textarea
            value={blocked}
            onChange={(e) => setBlocked(e.target.value)}
            rows={2}
            placeholder="e.g. Waiting on API keys from the client"
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-teal-400 focus:outline-none focus:ring-1 focus:ring-teal-400"
          />
        </div>
      </div>

      {error && <p className="mt-2 text-xs text-red-500">{error}</p>}

      <button
        type="submit"
        disabled={mutation.isPending || !done.trim() || !doing.trim()}
        className="mt-3 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {mutation.isPending ? 'Posting…' : 'Post standup'}
      </button>
    </form>
  );
}

// ── StandupCard ───────────────────────────────────────────────────────────────

function StandupCard({ post, isCurrentUser }: { post: StandupPost; isCurrentUser: boolean }) {
  return (
    <div className={`rounded-xl border p-4 ${isCurrentUser ? 'border-teal-200 bg-teal-50/40' : 'border-gray-200 bg-white'}`}>
      {/* Header */}
      <div className="mb-3 flex items-center gap-2.5">
        <div
          className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full text-xs font-semibold ${avatarColor(post.userName)}`}
        >
          {initials(post.userName)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium text-gray-900">
              {isCurrentUser ? 'You' : post.userName}
            </p>
            <LevelBadge level={Math.min(5, Math.max(1, post.userLevel)) as 1 | 2 | 3 | 4 | 5} />
          </div>
          <p className="text-xs text-gray-400">
            {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-2 text-sm">
        <div>
          <span className="font-medium text-gray-500">✅ Done</span>
          <p className="mt-0.5 text-gray-800">{post.done}</p>
        </div>
        <div>
          <span className="font-medium text-gray-500">🔨 Doing</span>
          <p className="mt-0.5 text-gray-800">{post.doing}</p>
        </div>
        {post.blocked && (
          <div>
            <span className="font-medium text-red-400">🚧 Blocked</span>
            <p className="mt-0.5 text-gray-800">{post.blocked}</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ── StandupFeed ───────────────────────────────────────────────────────────────

export default function StandupFeed({ sprintId, currentUserId }: StandupFeedProps) {
  const { apiGet } = useApi();

  const { data: standups, isLoading } = useQuery<StandupPost[]>({
    queryKey: ['standups', sprintId],
    queryFn: () => apiGet(`/api/v1/standups?sprintId=${sprintId}`),
  });

  const todayPosts = (standups ?? []).filter((s) => isToday(s.createdAt));
  const hasPostedToday = todayPosts.some((s) => s.userId === currentUserId);

  return (
    <div>
      {!hasPostedToday && <StandupForm sprintId={sprintId} />}

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-gray-100" />
          ))}
        </div>
      ) : todayPosts.length === 0 ? (
        <p className="text-sm text-gray-400">No standups posted today yet.</p>
      ) : (
        <div className="space-y-3">
          {todayPosts.map((post) => (
            <StandupCard
              key={post.id}
              post={post}
              isCurrentUser={post.userId === currentUserId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
