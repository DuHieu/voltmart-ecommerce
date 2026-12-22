'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import { ProductType } from '@/types';
import { toast } from 'sonner';

const WISHLIST_STORAGE_KEY = 'voltmart_wishlist';

interface WishlistContextType {
  wishlistIds: string[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (product: ProductType) => void;
  wishlistCount: number;
}

const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined
);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setWishlistIds(parsed.filter((id): id is string => typeof id === 'string'));
        }
      }
    } catch (error) {
      console.error('Error loading wishlist:', error);
    }
  }, []);

  const persistWishlist = useCallback((ids: string[]) => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(ids));
    } catch (error) {
      console.error('Error saving wishlist:', error);
    }
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(
    (product: ProductType) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(product.product_id);
        const next = exists
          ? prev.filter((id) => id !== product.product_id)
          : [...prev, product.product_id];
        persistWishlist(next);
        toast.success(exists ? 'Removed from wishlist' : 'Saved to wishlist', {
          description: product.title,
        });
        return next;
      });
    },
    [persistWishlist]
  );

  const value = useMemo(
    () => ({
      wishlistIds,
      isWishlisted,
      toggleWishlist,
      wishlistCount: wishlistIds.length,
    }),
    [wishlistIds, isWishlisted, toggleWishlist]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
