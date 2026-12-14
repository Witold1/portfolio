'use client';

import { useCallback, useEffect, useState } from 'react';

/**
 * Gallery lightbox synced to `?item=` on the pond.
 * Dedicated `/gallery/item/<slug>/` pages pass `forcedId` and keep that path.
 */
function readQueryId(queryKey) {
  if (typeof window === 'undefined') return '';
  return new URLSearchParams(window.location.search).get(queryKey) || '';
}

function writeQueryId(queryKey, id) {
  const url = new URL(window.location.href);
  if (id) url.searchParams.set(queryKey, id);
  else url.searchParams.delete(queryKey);
  const next = `${url.pathname}${url.search}${url.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (next === current) return;
  window.history.pushState(null, '', next);
}

function lookupItem(catalog, id) {
  if (!id || !Array.isArray(catalog) || catalog.length === 0) return null;
  return catalog.find((entry) => String(entry.id) === String(id)) || null;
}

export function useGalleryLightboxSynced({
  queryKey = 'item',
  catalog = null,
  forcedId = null,
} = {}) {
  const [queryId, setQueryId] = useState('');
  const [item, setItem] = useState(() => lookupItem(catalog, forcedId));

  useEffect(() => {
    const read = () => setQueryId(readQueryId(queryKey));
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [queryKey]);

  useEffect(() => {
    const id = forcedId || queryId;
    if (!id) {
      setItem(null);
      return;
    }
    const found = lookupItem(catalog, id);
    if (!found && (!Array.isArray(catalog) || catalog.length === 0)) return;
    setItem(found);
  }, [forcedId, queryId, catalog]);

  const open = useCallback(
    (nextItem) => {
      setItem(nextItem || null);
      if (forcedId) return;
      const id = nextItem?.id != null ? String(nextItem.id) : '';
      setQueryId(id);
      writeQueryId(queryKey, id);
    },
    [forcedId, queryKey],
  );

  const close = useCallback(() => {
    setItem(null);
    if (forcedId) return;
    setQueryId('');
    writeQueryId(queryKey, '');
  }, [forcedId, queryKey]);

  return {
    item,
    isOpen: Boolean(item),
    open,
    close,
  };
}
