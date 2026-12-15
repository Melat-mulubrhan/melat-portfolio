/**
 * progress.js
 * Saves which projects were visited and where the player stood (localStorage).
 * Safe when storage is blocked (private mode, SSR): it just stops persisting.
 */

import { useCallback, useRef, useState } from 'react';

export const PROGRESS_VERSION = 2;
export const DEFAULT_STORAGE_KEY = 'digital-world:progress:v2';

export function createEmptyProgress() {
  return { version: PROGRESS_VERSION, visited: {}, discoveries: {}, position: null };
}

function storageGet(key) {
  try {
    return typeof window === 'undefined' ? null : window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function storageSet(key, value) {
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(key, value);
  } catch {
    /* storage full or blocked: ignore */
  }
}
function storageRemove(key) {
  try {
    if (typeof window !== 'undefined') window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

export function loadProgress(storageKey = DEFAULT_STORAGE_KEY) {
  const empty = createEmptyProgress();
  const raw = storageGet(storageKey);
  if (!raw) return empty;
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || data.version !== PROGRESS_VERSION) return empty;
    const visited = {};
    if (data.visited && typeof data.visited === 'object') {
      for (const [id, ts] of Object.entries(data.visited)) {
        if (typeof ts === 'number') visited[id] = ts;
      }
    }
    const discoveries = {};
    if (data.discoveries && typeof data.discoveries === 'object') {
      for (const [id, ts] of Object.entries(data.discoveries)) {
        if (typeof ts === 'number') discoveries[id] = ts;
      }
    }
    const pos = data.position;
    const position =
      pos && Number.isFinite(pos.x) && Number.isFinite(pos.y) ? { x: pos.x, y: pos.y } : null;
    return { version: PROGRESS_VERSION, visited, discoveries, position };
  } catch {
    return empty;
  }
}

export function saveProgress(progress, storageKey = DEFAULT_STORAGE_KEY) {
  storageSet(storageKey, JSON.stringify(progress));
}

export function resetProgress(storageKey = DEFAULT_STORAGE_KEY) {
  storageRemove(storageKey);
  return createEmptyProgress();
}

export const isVisited = (visited, id) => Object.prototype.hasOwnProperty.call(visited, id);

export const isDiscovered = (discoveries, id) => Object.prototype.hasOwnProperty.call(discoveries, id);

export function markVisited(progress, id, now = Date.now()) {
  if (isVisited(progress.visited, id)) return progress;
  return { ...progress, visited: { ...progress.visited, [id]: now } };
}

export function markDiscovered(progress, id, now = Date.now()) {
  if (isDiscovered(progress.discoveries || {}, id)) return progress;
  return {
    ...progress,
    discoveries: { ...(progress.discoveries || {}), [id]: now },
  };
}

export function withPosition(progress, x, y) {
  return { ...progress, position: { x: Math.round(x), y: Math.round(y) } };
}

/** Only counts ids that still exist, so removed projects never skew the total. */
export function getCompletion(visited, validIds) {
  const total = validIds.length;
  const done = validIds.filter((id) => isVisited(visited, id)).length;
  return { visited: done, total, percent: total ? Math.round((done / total) * 100) : 0, done: total > 0 && done === total };
}

/**
 * Hook used by DigitalWorld. `visited` is React state; the position is kept in
 * a ref (it changes every frame) and only written to storage when asked.
 */
export function useProgress({ storageKey = DEFAULT_STORAGE_KEY, enabled = true } = {}) {
  const ref = useRef(null);
  if (ref.current === null) ref.current = enabled ? loadProgress(storageKey) : createEmptyProgress();

  const [visited, setVisited] = useState(() => ref.current.visited);
  const [discoveries, setDiscoveries] = useState(() => ref.current.discoveries || {});
  const [savedPosition] = useState(() => ref.current.position);

  const persist = useCallback(() => {
    if (enabled) saveProgress(ref.current, storageKey);
  }, [enabled, storageKey]);

  const visit = useCallback(
    (id) => {
      const next = markVisited(ref.current, id);
      if (next === ref.current) return;
      ref.current = next;
      setVisited(next.visited);
      persist();
    },
    [persist]
  );

  const discover = useCallback(
    (id) => {
      const next = markDiscovered(ref.current, id);
      if (next === ref.current) return;
      ref.current = next;
      setDiscoveries(next.discoveries);
      persist();
    },
    [persist]
  );

  const rememberPosition = useCallback(
    (x, y) => {
      ref.current = withPosition(ref.current, x, y);
      persist();
    },
    [persist]
  );

  const reset = useCallback(() => {
    ref.current = createEmptyProgress();
    setVisited({});
    setDiscoveries({});
    if (enabled) resetProgress(storageKey);
  }, [enabled, storageKey]);

  return { visited, discoveries, savedPosition, visit, discover, rememberPosition, reset };
}