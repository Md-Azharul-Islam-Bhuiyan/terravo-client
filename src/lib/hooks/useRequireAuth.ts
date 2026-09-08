'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { useCallback } from 'react';

export function useRequireAuth() {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, user, isAdmin } = useAuth();

  const requireAuth = useCallback(
    (callback: () => void, customRedirect?: string) => {
      if (!isAuthenticated) {
        const currentUrl = customRedirect || pathname || '/';
        router.push(`/signin?redirect=${encodeURIComponent(currentUrl)}`);
        return false;
      }
      callback();
      return true;
    },
    [isAuthenticated, pathname, router],
  );

  return { requireAuth, isAuthenticated, user, isAdmin };
}
