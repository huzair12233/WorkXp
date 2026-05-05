'use client';

import AppLayout from '@/components/layout/AppLayout';

export default function ProjectsPage() {
  return (
    <AppLayout>
      <div className="p-6 max-w-4xl">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-gray-900">Projects</h1>
          <p className="mt-0.5 text-sm text-gray-400">Browse and join available projects.</p>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 py-20 text-center">
          <svg className="mb-4 h-12 w-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <h2 className="text-base font-semibold text-gray-700">Project browser coming soon</h2>
          <p className="mt-1 text-sm text-gray-400">
            Your admin will assign you to a project. Check back here once it&apos;s live.
          </p>
        </div>
      </div>
    </AppLayout>
  );
}
