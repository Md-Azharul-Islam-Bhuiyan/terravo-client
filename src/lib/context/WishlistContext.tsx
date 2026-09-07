'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Api } from '../api/apiClient';
import { useAuth } from './AuthContext';
import { Heart, Check, X } from 'lucide-react';

interface WishlistItem {
  id: number;
  userId?: string;
  itemType: string;
  itemId: number;
  createdAt?: string;
  data?: any;
}

interface WishlistContextType {
  wishlistItems: WishlistItem[];
  loading: boolean;
  toggleWishlist: (itemType: string, itemId: number | string, itemData?: any) => Promise<boolean>;
  isInWishlist: (itemType: string, itemId: number | string) => boolean;
  refreshWishlist: () => Promise<void>;
  totalWishlistCount: number;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'terravo_wishlist_keys';
const LOCAL_STORAGE_ITEMS = 'terravo_wishlist_items';

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
  const [toastMessage, setToastMessage] = useState<{ text: string; added: boolean } | null>(null);

  // Helper to normalize keys
  const getKey = (itemType: string, itemId: number | string) => {
    return `${String(itemType).toLowerCase()}-${Number(itemId)}`;
  };

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const storedKeys = localStorage.getItem(LOCAL_STORAGE_KEY) || localStorage.getItem('travello_wishlist_keys');
      if (storedKeys) {
        const parsed = JSON.parse(storedKeys);
        if (Array.isArray(parsed)) {
          setCheckedItems(new Set(parsed));
        }
      }
      const storedItems = localStorage.getItem(LOCAL_STORAGE_ITEMS) || localStorage.getItem('travello_wishlist_items');
      if (storedItems) {
        const parsed = JSON.parse(storedItems);
        if (Array.isArray(parsed)) {
          setWishlistItems(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const data = await Api.getMyWishlist();
      if (data && Array.isArray(data)) {
        setWishlistItems(data);
        const serverKeys = data.map((item: WishlistItem) => getKey(item.itemType, item.itemId));
        
        // Merge server keys with any local keys
        setCheckedItems((prev) => {
          const merged = new Set([...Array.from(prev), ...serverKeys]);
          try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(Array.from(merged)));
            localStorage.setItem(LOCAL_STORAGE_ITEMS, JSON.stringify(data));
          } catch {}
          return merged;
        });
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  // Toast timer auto-dismiss
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        setToastMessage(null);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const toggleWishlist = useCallback(
    async (itemType: string, itemId: number | string, itemData?: any): Promise<boolean> => {
      const normType = String(itemType).toLowerCase();
      const normId = Number(itemId);
      const key = getKey(normType, normId);
      const isCurrentlyIn = checkedItems.has(key);
      const willBeIn = !isCurrentlyIn;

      // 1. Instant Optimistic State Update
      setCheckedItems((prev) => {
        const next = new Set(prev);
        if (isCurrentlyIn) {
          next.delete(key);
        } else {
          next.add(key);
        }
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(Array.from(next)));
        } catch {}
        return next;
      });

      // Update wishlist items list
      setWishlistItems((prev) => {
        let nextList: WishlistItem[];
        if (isCurrentlyIn) {
          nextList = prev.filter(
            (item) => !(String(item.itemType).toLowerCase() === normType && Number(item.itemId) === normId)
          );
        } else {
          const newItem: WishlistItem = {
            id: Date.now(),
            itemType: normType,
            itemId: normId,
            createdAt: new Date().toISOString(),
            data: itemData || { id: normId },
          };
          nextList = [newItem, ...prev];
        }
        try {
          localStorage.setItem(LOCAL_STORAGE_ITEMS, JSON.stringify(nextList));
        } catch {}
        return nextList;
      });

      // 2. Toast Feedback
      setToastMessage({
        text: willBeIn ? 'Saved to Wishlist' : 'Removed from Wishlist',
        added: willBeIn,
      });

      // 3. Sync with Backend if logged in
      if (isAuthenticated) {
        try {
          if (isCurrentlyIn) {
            await Api.removeFromWishlist(normType, normId);
          } else {
            await Api.addToWishlist(normType, normId);
          }
        } catch {
          // keep optimistic local state
        }
      }

      return willBeIn;
    },
    [checkedItems, isAuthenticated],
  );

  const isInWishlist = useCallback(
    (itemType: string, itemId: number | string): boolean => {
      return checkedItems.has(getKey(itemType, itemId));
    },
    [checkedItems],
  );

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        loading,
        toggleWishlist,
        isInWishlist,
        refreshWishlist,
        totalWishlistCount: checkedItems.size,
      }}
    >
      {children}

      {/* Floating Animated Wishlist Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[100] animate-bounce-in">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl border backdrop-blur-md transition-all ${
              toastMessage.added
                ? 'bg-slate-900/95 dark:bg-white/95 text-white dark:text-slate-900 border-rose-500/40 shadow-rose-500/10'
                : 'bg-slate-900/95 dark:bg-white/95 text-white dark:text-slate-900 border-slate-700/40'
            }`}
          >
            <div
              className={`w-7 h-7 rounded-xl flex items-center justify-center ${
                toastMessage.added ? 'bg-rose-500 text-white' : 'bg-slate-700 text-slate-300'
              }`}
            >
              <Heart size={14} fill={toastMessage.added ? 'currentColor' : 'none'} />
            </div>
            <p className="text-xs font-bold">{toastMessage.text}</p>
          </div>
        </div>
      )}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
