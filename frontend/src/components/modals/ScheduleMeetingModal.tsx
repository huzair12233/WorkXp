'use client';

import { useState, useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useApi } from '@/lib/api';

// ── Types ─────────────────────────────────────────────────────────────────────

type MeetingType =
  | 'SprintKickoff'
  | 'ClientMeeting'
  | 'Standup'
  | 'MentorSession'
  | 'DemoDay';

const MEETING_TYPE_LABELS: Record<MeetingType, string> = {
  SprintKickoff:  'Sprint Kickoff',
  ClientMeeting:  'Client Meeting',
  Standup:        'Standup',
  MentorSession:  'Mentor Session',
  DemoDay:        'Demo Day',
};

const DURATION_OPTIONS = [
  { value: 30, label: '30 minutes' },
  { value: 45, label: '45 minutes' },
  { value: 60, label: '1 hour' },
];

interface Meeting {
  id: string;
  roomUrl: string;
  scheduledAt: string;
  type: string;
  projectAssignmentId: string;
}

interface ScheduleMeetingModalProps {
  projectAssignmentId: string;
  isOpen: boolean;
  onClose: () => void;
  onCreated: (meeting: Meeting) => void;
}

// ── Default scheduled time: next hour ─────────────────────────────────────────

function defaultScheduledAt(): string {
  const d = new Date();
  d.setHours(d.getHours() + 1, 0, 0, 0);
  // datetime-local expects "YYYY-MM-DDTHH:MM"
  return d.toISOString().slice(0, 16);
}

// ── Modal ─────────────────────────────────────────────────────────────────────

export default function ScheduleMeetingModal({
  projectAssignmentId,
  isOpen,
  onClose,
  onCreated,
}: ScheduleMeetingModalProps) {
  const { apiPost } = useApi();
  const queryClient = useQueryClient();

  const [type, setType] = useState<MeetingType>('Standup');
  const [scheduledAt, setScheduledAt] = useState(defaultScheduledAt);
  const [duration, setDuration] = useState(30);
  const firstFieldRef = useRef<HTMLSelectElement>(null);

  // Focus first field when opened
  useEffect(() => {
    if (isOpen) {
      setScheduledAt(defaultScheduledAt());
      setTimeout(() => firstFieldRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Close on ESC
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const mutation = useMutation({
    mutationFn: () =>
      apiPost<Meeting>('/api/v1/meetings', {
        projectAssignmentId,
        scheduledAt: new Date(scheduledAt).toISOString(),
        type,
        durationMinutes: duration,
      }),
    onSuccess: (meeting) => {
      queryClient.invalidateQueries({ queryKey: ['meetings', projectAssignmentId] });
      onCreated(meeting);
      onClose();
    },
  });

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Schedule meeting"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="relative w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <svg className="h-4 w-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <h2 className="text-base font-semibold text-gray-900">Schedule a meeting</h2>
          </div>
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors text-lg leading-none"
          >
            ×
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={(e) => { e.preventDefault(); mutation.mutate(); }}
          className="space-y-4 p-5"
        >
          {/* Type */}
          <div>
            <label htmlFor="meeting-type" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">
              Meeting type
            </label>
            <select
              id="meeting-type"
              ref={firstFieldRef}
              value={type}
              onChange={(e) => setType(e.target.value as MeetingType)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
            >
              {(Object.entries(MEETING_TYPE_LABELS) as [MeetingType, string][]).map(
                ([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                )
              )}
            </select>
          </div>

          {/* Date + time */}
          <div>
            <label htmlFor="meeting-scheduled-at" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">
              Date &amp; time
            </label>
            <input
              id="meeting-scheduled-at"
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              required
              min={new Date().toISOString().slice(0, 16)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400"
            />
          </div>

          {/* Duration */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">
              Duration
            </label>
            <div className="flex gap-2">
              {DURATION_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDuration(opt.value)}
                  className={[
                    'flex-1 rounded-lg border py-2 text-sm font-medium transition-colors',
                    duration === opt.value
                      ? 'border-indigo-400 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50',
                  ].join(' ')}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Note */}
          <p className="text-xs text-gray-400">
            A Daily.co video room will be created automatically and the link shared with your team.
          </p>

          {mutation.isError && (
            <p className="text-xs text-red-500">
              {(mutation.error as Error)?.message ?? 'Failed to schedule meeting.'}
            </p>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={mutation.isPending}
              className="flex-1 rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {mutation.isPending ? 'Creating room…' : 'Schedule meeting'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
