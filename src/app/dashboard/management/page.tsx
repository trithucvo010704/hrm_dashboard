'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/contexts/AuthContext';

export default function ManagementPage() {
  const router = useRouter();
  const { isSuperAdmin, isAdmin } = useAuth();

  useEffect(() => {
    if (isSuperAdmin) router.replace('/dashboard/management/ai');
    else if (isAdmin) router.replace('/dashboard/management/team-members');
  }, [isAdmin, isSuperAdmin, router]);

  return <div className="min-h-64" />;
}
