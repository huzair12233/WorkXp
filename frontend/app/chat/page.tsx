'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/lib/api';
import AppLayout from '@/components/layout/AppLayout';

interface DashboardData {
  currentProject: { assignmentId: string } | null;
}

export default function ChatIndexPage() {
  const router = useRouter();
  const { apiGet } = useApi();

  const { data: me, isLoading } = useQuery<DashboardData>({
    queryKey: ['me'],
    queryFn: () => apiGet('/api/v1/users/me/dashboard'),
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (me?.currentProject?.assignmentId) {
      router.replace((`/chat/${me.currentProject.assignmentId}`) as never);
    }
  }, [me, router]);

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-6 space-y-3 max-w-3xl">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-gray-100" />
          <div className="h-96 animate-pulse rounded-xl bg-gray-100" />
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
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <h2 className="text-base font-semibold text-gray-700">No active project</h2>
          <p className="mt-1 text-sm text-gray-400">Join a project to access the client chat.</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex h-full items-center justify-center p-6">
        <p className="text-sm text-gray-400">Redirecting to client chat…</p>
      </div>
    </AppLayout>
  );
}
