'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/lib/api';
import AppLayout from '@/components/layout/AppLayout';

interface DashboardData {
  user: { id: string };
}

export default function ProfileIndexPage() {
  const router = useRouter();
  const { apiGet } = useApi();

  const { data: me, isLoading } = useQuery<DashboardData>({
    queryKey: ['me'],
    queryFn: () => apiGet('/api/v1/users/me/dashboard'),
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (me?.user?.id) {
      router.replace((`/profile/${me.user.id}`) as never);
    }
  }, [me, router]);

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-6 space-y-3 max-w-2xl">
          <div className="h-24 w-24 animate-pulse rounded-full bg-gray-100" />
          <div className="h-8 w-48 animate-pulse rounded-lg bg-gray-100" />
          <div className="h-4 w-32 animate-pulse rounded bg-gray-100" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex h-full items-center justify-center p-6">
        <p className="text-sm text-gray-400">Redirecting to your profile…</p>
      </div>
    </AppLayout>
  );
}
