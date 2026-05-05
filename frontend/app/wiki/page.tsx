'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/lib/api';
import AppLayout from '@/components/layout/AppLayout';

interface DashboardData {
  currentProject: { assignmentId: string } | null;
}

export default function WikiIndexPage() {
  const router = useRouter();
  const { apiGet } = useApi();

  const { data: me, isLoading } = useQuery<DashboardData>({
    queryKey: ['me'],
    queryFn: () => apiGet('/api/v1/users/me/dashboard'),
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (me?.currentProject?.assignmentId) {
      router.replace((`/wiki/${me.currentProject.assignmentId}`) as never);
    }
  }, [me, router]);

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-6 space-y-3 max-w-3xl">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-gray-100" />
          <div className="h-48 animate-pulse rounded-xl bg-gray-100" />
        </div>
      </AppLayout>
    );
  }

  if (!me?.currentProject?.assignmentId) {
    return (
      <AppLayout>
        <div className="flex h-full flex-col items-center justify-center p-6 text-center">
          <svg className="mb-4 h-12 w-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <h2 className="text-base font-semibold text-gray-700">No project wiki yet</h2>
          <p className="mt-1 text-sm text-gray-400">Join a project to access and contribute to the team wiki.</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex h-full items-center justify-center p-6">
        <p className="text-sm text-gray-400">Redirecting to your wiki…</p>
      </div>
    </AppLayout>
  );
}
