import { useCallback, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "fav_wallpapers";

function readFavorites() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState(readFavorites);

  useEffect(() => {
    const syncFavorites = () => setFavorites(readFavorites());
    window.addEventListener("storage", syncFavorites);
    window.addEventListener("favorites:updated", syncFavorites);

    return () => {
      window.removeEventListener("storage", syncFavorites);
      window.removeEventListener("favorites:updated", syncFavorites);
    };
  }, []);

  const persist = useCallback((next) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("favorites:updated"));
    return next;
  }, []);

  const toggleFavorite = useCallback(
    (item) => {
      setFavorites((current) => {
        const exists = current.some((favorite) => favorite.id === item.id);
        const normalized = {
          ...item,
          savedAt: item.savedAt || new Date().toISOString(),
        };

        return persist(
          exists
            ? current.filter((favorite) => favorite.id !== item.id)
            : [normalized, ...current]
        );
      });
    },
    [persist]
  );

  const removeFavorite = useCallback(
    (id) => {
      setFavorites((current) => persist(current.filter((favorite) => favorite.id !== id)));
    },
    [persist]
  );

  const clearFavorites = useCallback(() => {
    setFavorites(() => persist([]));
  }, [persist]);

  const favoriteIds = useMemo(() => new Set(favorites.map((item) => item.id)), [favorites]);
  const isFavorite = useCallback((id) => favoriteIds.has(id), [favoriteIds]);

  return {
    favorites,
    toggleFavorite,
    removeFavorite,
    clearFavorites,
    isFavorite,
  };
}
