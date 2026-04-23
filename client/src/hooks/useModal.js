import { useCallback, useState } from "react";

export function useModal() {
  const [selectedWallpaper, setSelectedWallpaper] = useState(null);

  const openModal = useCallback((wallpaper) => {
    setSelectedWallpaper(wallpaper);
  }, []);

  const closeModal = useCallback(() => {
    setSelectedWallpaper(null);
  }, []);

  return { selectedWallpaper, openModal, closeModal };
}
