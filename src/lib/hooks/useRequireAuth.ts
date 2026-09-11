'use client';

import { useAuth } from '@/lib/context/AuthContext';
import { useCallback } from 'react';

export function useRequireAuth() {
  const { isAuthenticated, user, isAdmin, openAuthModal } = useAuth();

  const requireAuth = useCallback(
    (callback: () => void) => {
      if (!isAuthenticated) {
        openAuthModal('signin', callback);
        return false;
      }
      callback();
      return true;
    },
    [isAuthenticated, openAuthModal],
  );

  return { requireAuth, isAuthenticated, user, isAdmin, openAuthModal };
}
