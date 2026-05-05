'use client';

import { useState, useEffect, useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useApi } from '@/lib/api';

interface StandupModalProps {
  sprintId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function StandupModal({ sprintId, isOpen, onClose, onSuccess }: StandupModalProps) {
  const { apiPost } = useApi();
  const [done, setDone] = useState('');
  const [doing, setDoing] = useState('');
  const [blocked, setBlocked] = useState('');
  const doneRef = useRef<HTMLTextAreaElement>(null);

  // Focus first field when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => doneRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Close on ESC
  useEffect(() => {
    if (!isOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const mutation = useMutation({
    mutationFn: () =>
      apiPost('/api/v1/standups', {
        sprintId,
        done: done.trim(),
        doing: doing.trim(),
        blocked: blocked.trim() || undefined,
      }),
    onSuccess: () => {
      setDone('');
      setDoing('');
      setBlocked('');
      onSuccess();
      onClose();
    },
  });

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Post standup"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="text-base font-semibold text-gray-900">Post today's standup</h2>
          <button
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors text-lg leading-none"
          >
            ×
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!done.trim() || !doing.trim()) return;
            mutation.mutate();
          }}
          className="p-5 space-y-4"
        >
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-500 uppercase tracking-wide">
              ✅ What did you complete?
            </label>
            <textarea
              ref={doneRef}
              value={done}
              onChange={(e) => setDone(e.target.value)}
              rows={3}
              required
              placeholder="Yesterday I finished…"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-teal-400 focus:outline-none focus:ring-1 focus:ring-teal-400 resize-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-500 uppercase tracking-wide">
              🔨 What are you working on today?
            </label>
            <textarea
              value={doing}
              onChange={(e) => setDoing(e.target.value)}
              rows={3}
              required
              placeholder="Today I'm working on…"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-teal-400 focus:outline-none focus:ring-1 focus:ring-teal-400 resize-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-gray-500 uppercase tracking-wide">
              🚧 Any blockers?{' '}
              <span className="normal-case font-normal text-gray-400">(optional)</span>
            </label>
            <textarea
              value={blocked}
              onChange={(e) => setBlocked(e.target.value)}
              rows={2}
              placeholder="Nothing blocking me right now"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-teal-400 focus:outline-none focus:ring-1 focus:ring-teal-400 resize-none"
            />
          </div>

          {mutation.isError && (
            <p className="text-xs text-red-500">
              {(mutation.error as Error)?.message ?? 'Failed to post standup.'}
            </p>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={mutation.isPending || !done.trim() || !doing.trim()}
              className="flex-1 rounded-lg bg-teal-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {mutation.isPending ? 'Posting…' : 'Post standup'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
