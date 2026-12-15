/**
 * Player.jsx
 * SVG avatar, drawn with its feet at (0,0). DigitalWorld moves it by setting
 * the `transform` attribute on `groupRef` every frame, so React never
 * re-renders just because the player moved.
 */

import { memo } from 'react';

function Player({
  groupRef,
  facing = 'down',
  moving = false,
  color = '#ea6a3c',
  skin = '#f4cfae',
  hair = '#3a2a22',
}) {
  const side = facing === 'left' || facing === 'right';

  return (
    <g ref={groupRef} className="dw-player" data-facing={facing} data-moving={moving ? 'true' : 'false'}>
      <ellipse className="dw-player-shadow" cx="0" cy="2" rx="15" ry="6" />
      <g className="dw-player-body">
        <g className="dw-leg dw-leg-a">
          <rect x="-8" y="-14" width="6.5" height="16" rx="3" fill="#2f2b3f" />
        </g>
        <g className="dw-leg dw-leg-b">
          <rect x="1.5" y="-14" width="6.5" height="16" rx="3" fill="#2f2b3f" />
        </g>
        <rect x="-11" y="-34" width="22" height="24" rx="8" fill={color} />
        <rect x="-11" y="-17" width="22" height="3.5" fill="rgba(0,0,0,.16)" />

        <g transform={facing === 'left' ? 'scale(-1 1)' : undefined}>
          {facing === 'down' && (
            <>
              <circle cx="0" cy="-45" r="12" fill={skin} />
              <path
                d="M-12.5 -46 A12.5 12.5 0 0 1 12.5 -46 Q7 -52 0 -50 Q-7 -52 -12.5 -46 Z"
                fill={hair}
              />
              <circle cx="-4.5" cy="-44" r="1.7" fill="#2a2330" />
              <circle cx="4.5" cy="-44" r="1.7" fill="#2a2330" />
              <path d="M-3 -39 Q0 -36.5 3 -39" stroke="#8a4b3c" fill="none" strokeWidth="1.4" strokeLinecap="round" />
            </>
          )}
          {facing === 'up' && <circle cx="0" cy="-45" r="12.5" fill={hair} />}
          {side && (
            <>
              <circle cx="-1" cy="-46" r="12.5" fill={hair} />
              <ellipse cx="3.5" cy="-44" rx="8.5" ry="9.5" fill={skin} />
              <circle cx="6.5" cy="-44.5" r="1.7" fill="#2a2330" />
            </>
          )}
        </g>
      </g>
    </g>
  );
}

export default memo(Player);