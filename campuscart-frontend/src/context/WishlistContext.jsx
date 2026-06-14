// campuscart-frontend/src/context/WishlistContext.jsx

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { wishlistAPI } from '../api/wishlist.api';
import { useAuth }     from './AuthContext';

/**
 * WishlistContext stores the set of wishlisted product IDs globally.
 *
 * Why a context instead of fetching inside each component?
 * - A product grid has 12 cards. Without context, each card
 *   makes its own API call to check wishlist status = 12 calls.
 * - With context, we fetch all IDs once on login and store them.
 *   Each card checks against the local Set — zero extra API calls.
 * - When the user toggles a wishlist item, we update the local Set
 *   immediately (optimistic update) so the UI feels instant.
 */
const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();

  // Store as a Set for O(1) lookup — much faster than array.includes()
  const [wishlistedIds, setWishlistedIds] = useState(new Set());
  const [loading,       setLoading]       = useState(false);

  // Fetch all wishlisted IDs when user logs in
  const fetchWishlistIds = useCallback(async () => {
    if (!user) {
      setWishlistedIds(new Set());
      return;
    }
    setLoading(true);
    try {
      const { data } = await wishlistAPI.getIds();
      setWishlistedIds(new Set(data.data.ids));
    } catch (err) {
      console.error('Failed to fetch wishlist IDs:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchWishlistIds();
  }, [fetchWishlistIds]);

  // Check if a product is wishlisted — O(1) Set lookup
  const isWishlisted = (productId) => wishlistedIds.has(productId);

  /**
   * Toggle wishlist with optimistic update.
   *
   * Optimistic update means we update the UI immediately
   * before the API call completes. If the API fails, we roll back.
   * This makes the UI feel instant even on slow connections.
   */
  const toggleWishlist = async (productId) => {
    if (!user) return { requiresAuth: true };

    const wasWishlisted = wishlistedIds.has(productId);

    // 1. Optimistic update — update UI immediately
    setWishlistedIds((prev) => {
      const next = new Set(prev);
      if (wasWishlisted) {
        next.delete(productId);
      } else {
        next.add(productId);
      }
      return next;
    });

    try {
      // 2. Actual API call
      const { data } = await wishlistAPI.toggle(productId);
      // 3. Sync with server response (in case server state differs)
      setWishlistedIds((prev) => {
        const next = new Set(prev);
        if (data.data.wishlisted) {
          next.add(productId);
        } else {
          next.delete(productId);
        }
        return next;
      });
      return { wishlisted: data.data.wishlisted };
    } catch (err) {
      // 4. Rollback on failure
      setWishlistedIds((prev) => {
        const next = new Set(prev);
        if (wasWishlisted) {
          next.add(productId);    // put it back
        } else {
          next.delete(productId); // remove the optimistic add
        }
        return next;
      });
      throw err;
    }
  };

  // Called from the wishlist page after explicit removal
  const removeFromContext = (productId) => {
    setWishlistedIds((prev) => {
      const next = new Set(prev);
      next.delete(productId);
      return next;
    });
  };

  return (
    <WishlistContext.Provider value={{
      wishlistedIds,
      isWishlisted,
      toggleWishlist,
      removeFromContext,
      loading,
      count: wishlistedIds.size,
      refetch: fetchWishlistIds,
    }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used inside WishlistProvider');
  return context;
};