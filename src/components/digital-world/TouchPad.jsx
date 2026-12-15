/**
 * TouchPad.jsx
 * Virtual joystick (left) + action button (right) built on pointer events.
 *  - onMove({x, y})  called with a vector in -1..1 (dead zone already applied);
 *                    {0,0} when released. Keep it cheap: store it in a ref.
 *  - onAction()      called when the action button is pressed.
 * Multi-touch safe: the stick and the button track their own pointers.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

const DEAD_ZONE = 0.14;

export default function TouchPad({ onMove, onAction, ready = false, actionLabel = 'Enter' }) {
  const baseRef = useRef(null);
  const activeId = useRef(null);
  const moveRef = useRef(onMove);
  moveRef.current = onMove;
  const [knob, setKnob] = useState({ x: 0, y: 0, active: false });

  const emit = useCallback((v) => {
    if (moveRef.current) moveRef.current(v);
  }, []);

  const release = useCallback(() => {
    activeId.current = null;
    setKnob({ x: 0, y: 0, active: false });
    emit({ x: 0, y: 0 });
  }, [emit]);

  const update = useCallback(
    (e) => {
      const el = baseRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const radius = rect.width / 2;
      const travel = radius * 0.62;
      const dx = e.clientX - (rect.left + radius);
      const dy = e.clientY - (rect.top + radius);
      const dist = Math.hypot(dx, dy) || 1;
      const clamped = Math.min(dist, travel);
      setKnob({ x: (dx / dist) * clamped, y: (dy / dist) * clamped, active: true });

      let magnitude = clamped / travel;
      if (magnitude < DEAD_ZONE) {
        emit({ x: 0, y: 0 });
        return;
      }
      magnitude = (magnitude - DEAD_ZONE) / (1 - DEAD_ZONE);
      emit({ x: (dx / dist) * magnitude, y: (dy / dist) * magnitude });
    },
    [emit]
  );

  // Never leave the player "stuck walking" if the pad unmounts mid-touch.
  useEffect(() => () => emit({ x: 0, y: 0 }), [emit]);

  return (
    <div className="dw-touchpad" onContextMenu={(e) => e.preventDefault()}>
      <div
        ref={baseRef}
        className={`dw-stick${knob.active ? ' is-active' : ''}`}
        role="presentation"
        onPointerDown={(e) => {
          if (activeId.current !== null) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          activeId.current = e.pointerId;
          update(e);
        }}
        onPointerMove={(e) => {
          if (e.pointerId === activeId.current) update(e);
        }}
        onPointerUp={(e) => {
          if (e.pointerId === activeId.current) release();
        }}
        onPointerCancel={(e) => {
          if (e.pointerId === activeId.current) release();
        }}
      >
        <div className="dw-stick-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
      </div>

      <button
        type="button"
        tabIndex={-1}
        className={`dw-action${ready ? ' is-ready' : ''}`}
        aria-label={actionLabel}
        onPointerDown={(e) => {
          e.preventDefault();
          if (onAction) onAction();
        }}
      >
        {actionLabel}
      </button>
    </div>
  );
}