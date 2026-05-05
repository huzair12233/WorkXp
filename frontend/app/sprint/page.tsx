'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/lib/api';
import AppLayout from '@/components/layout/AppLayout';

interface DashboardData {
  currentProject: { sprintId: string | null } | null;
}

export default function SprintIndexPage() {
  const router = useRouter();
  const { apiGet } = useApi();

  const { data: me, isLoading } = useQuery<DashboardData>({
    queryKey: ['me'],
    queryFn: () => apiGet('/api/v1/users/me/dashboard'),
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (me?.currentProject?.sprintId) {
      router.replace((`/sprint/${me.currentProject.sprintId}`) as never);
    }
  }, [me, router]);

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-6 space-y-3 max-w-4xl">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-gray-100" />
          <div className="h-64 animate-pulse rounded-xl bg-gray-100" />
        </div>
      </AppLayout>
    );
  }

  if (!me?.currentProject?.sprintId) {
    return (
      <AppLayout>
        <div className="flex h-full flex-col items-center justify-center p-6 text-center">
          <svg className="mb-4 h-12 w-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h2 className="text-base font-semibold text-gray-700">No active sprint</h2>
          <p className="mt-1 text-sm text-gray-400">
            {me?.currentProject
              ? 'Your project has no active sprint yet. Ask your Scrum Master to start one.'
              : 'Join a project first to see your sprint board.'}
          </p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex h-full items-center justify-center p-6">
        <p className="text-sm text-gray-400">Redirecting to your sprint…</p>
      </div>
    </AppLayout>
  );
}
