/**
 * useGameLoop.js
 * requestAnimationFrame loop with a clamped delta time (seconds).
 * The callback may change every render; the loop itself only restarts when
 * `running` flips.
 */

import { useEffect, useRef } from 'react';

export function useGameLoop(callback, running = true, maxDelta = 0.05) {
  const cbRef = useRef(callback);
  cbRef.current = callback;

  useEffect(() => {
    if (!running) return undefined;
    let frame = 0;
    let last = performance.now();

    const tick = (now) => {
      const dt = Math.min(maxDelta, Math.max(0, (now - last) / 1000));
      last = now;
      cbRef.current(dt, now);
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, maxDelta]);
}

export default useGameLoop;