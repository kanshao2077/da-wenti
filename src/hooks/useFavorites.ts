import { useState, useEffect, useCallback } from 'react';

const FAVORITES_KEY = 'curiosity_favorites';

export function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState<Set<number>>(() => {
    if (typeof window === 'undefined') return new Set();
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favoriteIds]));
  }, [favoriteIds]);

  const toggleFavorite = useCallback((id: number) => {
    setFavoriteIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const isFavorite = useCallback((id: number) => favoriteIds.has(id), [favoriteIds]);

  return {
    favoriteIds,
    toggleFavorite,
    isFavorite,
  };
}
