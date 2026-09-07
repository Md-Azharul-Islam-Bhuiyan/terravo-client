'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { useCallback } from 'react';

export function useRequireAuth() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isAuthenticated, user, isAdmin } = useAuth();

  const requireAuth = useCallback(
    (callback: () => void, customRedirect?: string) => {
      if (!isAuthenticated) {
        const currentUrl =
          customRedirect ||
          (pathname
            ? `${pathname}${searchParams?.toString() ? `?${searchParams.toString()}` : ''}`
            : '/');
        router.push(`/signin?redirect=${encodeURIComponent(currentUrl)}`);
        return false;
      }
      callback();
      return true;
    },
    [isAuthenticated, pathname, searchParams, router],
  );

  return { requireAuth, isAuthenticated, user, isAdmin };
}
