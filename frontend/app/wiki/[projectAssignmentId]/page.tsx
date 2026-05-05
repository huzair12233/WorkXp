'use client';

import { use, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useApi } from '@/lib/api';
import AppLayout from '@/components/layout/AppLayout';
import WikiEditor from '@/components/wiki/WikiEditor';

// ── Types ─────────────────────────────────────────────────────────────────────

interface WikiPageSummary {
  id: string;
  title: string;
  updatedAt: string;
  preview: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

// ── Wiki sidebar ──────────────────────────────────────────────────────────────

interface WikiSidebarProps {
  pages: WikiPageSummary[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
}

function WikiSidebar({ pages, selectedId, onSelect, onNew }: WikiSidebarProps) {
  return (
    <aside className="flex h-full w-56 flex-col border-r border-gray-200 bg-white shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">Wiki</p>
        <button
          onClick={onNew}
          title="New page"
          className={[
            'flex h-6 w-6 items-center justify-center rounded text-base leading-none transition-colors',
            selectedId === null
              ? 'bg-teal-100 text-teal-700'
              : 'text-gray-400 hover:bg-gray-100 hover:text-gray-700',
          ].join(' ')}
        >
          +
        </button>
      </div>

      {/* Page list */}
      <nav className="flex-1 overflow-y-auto py-2">
        {pages.length === 0 ? (
          <div className="px-4 py-6 text-center">
            <p className="text-xs text-gray-400">No pages yet.</p>
            <p className="mt-1 text-xs text-gray-400">Click + to create one.</p>
          </div>
        ) : (
          <ul className="space-y-0.5 px-2">
            {pages.map((p) => (
              <li key={p.id}>
                <button
                  onClick={() => onSelect(p.id)}
                  className={[
                    'w-full rounded-lg px-3 py-2 text-left transition-colors',
                    p.id === selectedId
                      ? 'bg-teal-50 text-teal-700'
                      : 'text-gray-700 hover:bg-gray-50',
                  ].join(' ')}
                >
                  <p className="truncate text-sm font-medium leading-tight">
                    {p.title || 'Untitled'}
                  </p>
                  <p className="mt-0.5 text-[10px] text-gray-400">
                    {formatDate(p.updatedAt)}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </aside>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyState({ onNew }: { onNew: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center text-center p-8">
      {/* Book icon */}
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100">
        <svg className="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      </div>
      <p className="text-base font-medium text-gray-700">Start your project wiki</p>
      <p className="mt-1 text-sm text-gray-400">
        Document decisions, architecture, and processes for your team.
      </p>
      <button
        onClick={onNew}
        className="mt-5 rounded-lg bg-teal-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-700"
      >
        Create first page
      </button>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function WikiPage({
  params,
}: {
  params: Promise<{ projectAssignmentId: string }>;
}) {
  const { projectAssignmentId } = use(params);
  const { apiGet } = useApi();
  const queryClient = useQueryClient();

  // null = new-page mode; string = editing that page
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);

  const { data: pages = [], isLoading } = useQuery<WikiPageSummary[]>({
    queryKey: ['wiki-pages', projectAssignmentId],
    queryFn: () => apiGet(`/api/v1/wiki?projectAssignmentId=${projectAssignmentId}`),
  });

  // Auto-select first page on initial load (if any)
  // (only once — don't override user selection)
  const [autoSelected, setAutoSelected] = useState(false);
  if (!autoSelected && pages.length > 0 && selectedPageId === null) {
    setAutoSelected(true);
    setSelectedPageId(pages[0].id);
  }

  function handleNew() {
    setSelectedPageId(null);
  }

  function handleCreated(newPageId: string) {
    setSelectedPageId(newPageId);
    // Sidebar refreshes via React Query invalidation inside WikiEditor
  }

  // Show new-page editor if no pages at all
  const showEmptyState = !isLoading && pages.length === 0 && selectedPageId === null;
  const showEditor = selectedPageId !== null || (!showEmptyState && !isLoading);

  return (
    <AppLayout>
      <div className="flex h-full overflow-hidden">
        {/* Wiki sidebar */}
        {isLoading ? (
          <aside className="w-56 shrink-0 border-r border-gray-200 bg-white">
            <div className="p-4 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-9 animate-pulse rounded-lg bg-gray-100" />
              ))}
            </div>
          </aside>
        ) : (
          <WikiSidebar
            pages={pages}
            selectedId={selectedPageId}
            onSelect={setSelectedPageId}
            onNew={handleNew}
          />
        )}

        {/* Main area */}
        <main className="flex flex-1 flex-col overflow-hidden bg-white">
          {showEmptyState ? (
            <EmptyState onNew={() => setSelectedPageId(null)} />
          ) : showEditor ? (
            <WikiEditor
              key={selectedPageId ?? 'new'} // remount when switching pages
              pageId={selectedPageId}
              projectAssignmentId={projectAssignmentId}
              onCreated={handleCreated}
            />
          ) : (
            <div className="flex flex-1 items-center justify-center">
              <p className="text-sm text-gray-400">Select a page or create a new one.</p>
            </div>
          )}
        </main>
      </div>
    </AppLayout>
  );
}
