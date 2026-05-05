'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import { useApi } from '@/lib/api';
import WikiToolbar from './WikiToolbar';

// ── Types ─────────────────────────────────────────────────────────────────────

interface WikiPage {
  id: string;
  title: string;
  content: Record<string, unknown>;
  projectAssignmentId: string;
  updatedAt: string;
}

export interface WikiEditorProps {
  pageId: string | null;
  projectAssignmentId: string;
  /** Called after a new page is created so the sidebar can select it */
  onCreated?: (pageId: string) => void;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatSecondsAgo(seconds: number): string {
  if (seconds < 5) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const m = Math.floor(seconds / 60);
  return `${m}m ago`;
}

// ── WikiEditor ────────────────────────────────────────────────────────────────

export default function WikiEditor({ pageId, projectAssignmentId, onCreated }: WikiEditorProps) {
  const { apiGet, apiPost, apiPut } = useApi();
  const queryClient = useQueryClient();
  const isNew = pageId === null;

  const [title, setTitle] = useState('');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [secondsAgo, setSecondsAgo] = useState(0);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => { isMountedRef.current = false; };
  }, []);

  // ── Editor instance ────────────────────────────────────────────────────────

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: 'Start writing your documentation…',
      }),
    ],
    editorProps: {
      attributes: {
        class:
          'tiptap prose prose-sm prose-gray max-w-none focus:outline-none min-h-[400px] px-1 py-2',
      },
    },
    // Disable auto-focus so it doesn't steal focus from the title
    autofocus: false,
  });

  // ── Fetch existing page ────────────────────────────────────────────────────

  const { data: page, isLoading } = useQuery<WikiPage>({
    queryKey: ['wiki-page', pageId],
    queryFn: () => apiGet(`/api/v1/wiki/${pageId}`),
    enabled: !isNew,
  });

  // When page loads (or changes), populate editor + title
  useEffect(() => {
    if (!editor || !page) return;
    setTitle(page.title);
    // Replace editor content without adding to undo history
    editor.commands.setContent(page.content);
    setSaveStatus('idle');
    setLastSavedAt(null);
  }, [editor, page]);

  // Reset when switching to new-page mode
  useEffect(() => {
    if (!editor || !isNew) return;
    setTitle('');
    editor.commands.setContent('');
    setSaveStatus('idle');
    setLastSavedAt(null);
  }, [editor, isNew]);

  // ── "Last saved X seconds ago" ticker ─────────────────────────────────────

  useEffect(() => {
    if (!lastSavedAt) return;
    setSecondsAgo(0);
    const id = setInterval(() => {
      if (!isMountedRef.current) return;
      setSecondsAgo((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [lastSavedAt]);

  // ── Save mutations ─────────────────────────────────────────────────────────

  const createMutation = useMutation({
    mutationFn: () =>
      apiPost<WikiPage>('/api/v1/wiki', {
        projectAssignmentId,
        title: title.trim(),
        content: editor!.getJSON(),
      }),
    onSuccess: (newPage) => {
      queryClient.invalidateQueries({ queryKey: ['wiki-pages', projectAssignmentId] });
      queryClient.setQueryData(['wiki-page', newPage.id], newPage);
      setSaveStatus('saved');
      setLastSavedAt(new Date());
      onCreated?.(newPage.id);
    },
    onError: () => setSaveStatus('error'),
  });

  const updateMutation = useMutation({
    mutationFn: (payload: { title?: string; content?: Record<string, unknown> }) =>
      apiPut<WikiPage>(`/api/v1/wiki/${pageId}`, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(['wiki-page', pageId], updated);
      queryClient.invalidateQueries({ queryKey: ['wiki-pages', projectAssignmentId] });
      if (isMountedRef.current) {
        setSaveStatus('saved');
        setLastSavedAt(new Date());
      }
    },
    onError: () => {
      if (isMountedRef.current) setSaveStatus('error');
    },
  });

  // ── Auto-save on blur (debounced 1 second) ─────────────────────────────────

  const scheduleAutoSave = useCallback(() => {
    if (isNew || !pageId) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      if (!editor || !isMountedRef.current) return;
      setSaveStatus('saving');
      updateMutation.mutate({ content: editor.getJSON() });
    }, 1000);
  }, [isNew, pageId, editor, updateMutation]);

  useEffect(() => {
    if (!editor) return;
    editor.on('blur', scheduleAutoSave);
    return () => {
      editor.off('blur', scheduleAutoSave);
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [editor, scheduleAutoSave]);

  // ── Render helpers ─────────────────────────────────────────────────────────

  const isBusy = createMutation.isPending || updateMutation.isPending;

  function handleSave() {
    if (!title.trim()) return;
    if (isNew) {
      createMutation.mutate();
    } else {
      setSaveStatus('saving');
      updateMutation.mutate({ title: title.trim(), content: editor?.getJSON() });
    }
  }

  function handleTitleBlur() {
    if (!isNew && pageId && title.trim() && title !== page?.title) {
      setSaveStatus('saving');
      updateMutation.mutate({ title: title.trim() });
    }
  }

  // ── Loading state ──────────────────────────────────────────────────────────

  if (!isNew && isLoading) {
    return (
      <div className="flex flex-col gap-4 p-6">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-gray-100" />
        <div className="h-4 w-full animate-pulse rounded bg-gray-100" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-gray-100" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-gray-100" />
      </div>
    );
  }

  // ── Main render ────────────────────────────────────────────────────────────

  return (
    <div className="flex h-full flex-col">
      {/* Title + save status */}
      <div className="flex items-center gap-3 border-b border-gray-100 px-6 py-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={handleTitleBlur}
          placeholder={isNew ? 'Page title…' : 'Untitled'}
          className="flex-1 bg-transparent text-lg font-semibold text-gray-900 placeholder:text-gray-300 focus:outline-none"
        />

        {/* Save status indicator */}
        <div className="flex items-center gap-2 text-xs text-gray-400 shrink-0">
          {saveStatus === 'saving' && (
            <span className="flex items-center gap-1">
              <svg className="h-3 w-3 animate-spin text-teal-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Saving…
            </span>
          )}
          {saveStatus === 'saved' && lastSavedAt && (
            <span className="text-green-500">
              ✓ Saved {formatSecondsAgo(secondsAgo)}
            </span>
          )}
          {saveStatus === 'error' && (
            <span className="text-red-400">Save failed</span>
          )}
        </div>

        {/* Manual save for new pages */}
        {isNew && (
          <button
            onClick={handleSave}
            disabled={isBusy || !title.trim()}
            className="rounded-lg bg-teal-600 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {createMutation.isPending ? 'Saving…' : 'Save page'}
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="border-b border-gray-100 px-6 py-2">
        <WikiToolbar editor={editor} />
      </div>

      {/* Editor content */}
      <div className="flex-1 overflow-y-auto px-6">
        <EditorContent editor={editor} className="h-full" />
      </div>
    </div>
  );
}
