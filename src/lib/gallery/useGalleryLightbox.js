'use client';

import { useCallback, useState } from 'react';

/**
 * Local lightbox state (no Next router). Safe in App Router + Tina iframe.
 */
export function useGalleryLightbox() {
  const [item, setItem] = useState(null);

  const open = useCallback((nextItem) => {
    setItem(nextItem || null);
  }, []);

  const close = useCallback(() => {
    setItem(null);
  }, []);

  return {
    item,
    isOpen: Boolean(item),
    open,
    close,
  };
}
