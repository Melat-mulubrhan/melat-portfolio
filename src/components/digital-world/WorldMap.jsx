/**
 * WorldMap.jsx
 * Pure SVG renderer for the world. It owns no game logic.
 *
 * Performance notes:
 *  - The <svg> viewBox and the player's transform are updated imperatively by
 *    DigitalWorld (via svgRef / playerRef), not through React props.
 *  - Static ground layers are memoized; buildings and decor are memoized.
 *  - The player is spliced into the depth-sorted entity list at `depthIndex`,
 *    so it walks behind buildings and trees that are "in front" of it.
 */

import { memo, useId } from 'react';
import Player from './Player.jsx';
import { HUB_THEME, LAYOUT, THEMES } from './layout.js';
import { isDiscovered, isVisited } from './progress.js';
import { truncate } from './projectUtils.js';

const W = LAYOUT.buildingW;
const H = LAYOUT.buildingH;

/* --------------------------------- buildings ------------------------------- */

function Door({ t, fill, glass = 'rgba(255,236,190,.85)' }) {
  return (
    <g>
      <rect x={W / 2 - 19} y={H - 56} width="38" height="56" rx="5" fill={fill || t.sign} />
      <rect x={W / 2 - 13} y={H - 50} width="26" height="30" rx="3" fill={glass} />
      <circle cx={W / 2 + 11} cy={H - 24} r="2.4" fill={t.accent} />
    </g>
  );
}

function RestaurantArt({ t }) {
  const stripes = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <>
      <rect x="0" y="34" width={W} height={H - 34} rx="6" fill={t.wall} stroke={t.sign} strokeOpacity=".3" strokeWidth="2" />
      <rect x="180" y="-6" width="22" height="34" rx="3" fill={t.wallShade} />
      <rect x="-6" y="14" width={W + 12} height="24" rx="7" fill={t.roof} />
      {stripes.map((i) => (
        <rect key={`a${i}`} x={i * 30} y="38" width="30" height="26" fill={i % 2 ? '#fff7ea' : t.accent} />
      ))}
      {stripes.map((i) => (
        <circle key={`c${i}`} cx={i * 30 + 15} cy="64" r="15" fill={i % 2 ? '#fff7ea' : t.accent} />
      ))}
      <rect x="14" y="90" width="78" height="46" rx="5" fill="#ffe6b0" stroke={t.sign} strokeWidth="3" />
      <line x1="53" y1="90" x2="53" y2="136" stroke={t.sign} strokeWidth="3" />
      <rect x="148" y="94" width="78" height="42" rx="4" fill="#2f3b34" stroke={t.wallShade} strokeWidth="3" />
      {[106, 116, 126].map((y, i) => (
        <line key={y} x1="158" y1={y} x2={i === 2 ? 190 : 214} y2={y} stroke="#f5f1e6" strokeWidth="2.5" strokeLinecap="round" />
      ))}
      <Door t={t} />
    </>
  );
}

function BoutiqueArt({ t }) {
  const scallops = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <>
      <rect x="0" y="30" width={W} height={H - 30} rx="8" fill={t.wall} stroke={t.sign} strokeOpacity=".25" strokeWidth="2" />
      <path d={`M-8 34 L22 4 H${W - 22} L${W + 8} 34 Z`} fill={t.roof} />
      {scallops.map((i) => (
        <path key={i} d={`M${i * 30} 34 h30 a15 15 0 0 1 -30 0 Z`} fill={i % 2 ? '#fff' : t.accent} />
      ))}
      <rect x="14" y="76" width="78" height="64" rx="6" fill="#fdeaf1" stroke={t.sign} strokeWidth="3" />
      <circle cx="53" cy="92" r="7" fill="#f3cdb8" />
      <path d="M45 100 H61 L69 134 H37 Z" fill={t.accent} />
      <rect x="148" y="76" width="78" height="64" rx="6" fill="#fdeaf1" stroke={t.sign} strokeWidth="3" />
      <line x1="156" y1="88" x2="218" y2="88" stroke={t.sign} strokeWidth="2.5" />
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${166 + i * 22} 88 l-8 8 v26 h16 v-26 Z`} fill={i === 1 ? t.roof : t.accent} />
      ))}
      <rect x="12" y="142" width="82" height="9" rx="3" fill="#8b5e3c" />
      <rect x="146" y="142" width="82" height="9" rx="3" fill="#8b5e3c" />
      {[22, 40, 58, 76, 156, 174, 192, 210].map((x) => (
        <circle key={x} cx={x} cy="141" r="4.5" fill={t.accent} />
      ))}
      <Door t={t} />
    </>
  );
}

function AtelierArt({ t }) {
  const patch = ['#e07a5f', '#f2cc8f', '#81b29a', '#3d405b', '#e9c46a', '#a8dadc'];
  return (
    <>
      <rect x="0" y="30" width={W} height={H - 30} rx="6" fill={t.wall} stroke={t.sign} strokeOpacity=".3" strokeWidth="2" />
      <rect x="-6" y="24" width={W + 12} height="14" rx="5" fill={t.roof} />
      <path d="M34 26 L54 4 H186 L206 26 Z" fill="#cfe9f1" stroke={t.sign} strokeWidth="3" strokeLinejoin="round" />
      <line x1="98" y1="4" x2="90" y2="26" stroke={t.sign} strokeWidth="2" />
      <line x1="142" y1="4" x2="150" y2="26" stroke={t.sign} strokeWidth="2" />
      <path d="M14 140 V100 a39 39 0 0 1 78 0 V140 Z" fill="#dff1f6" stroke={t.sign} strokeWidth="3" />
      <line x1="53" y1="61" x2="53" y2="140" stroke={t.sign} strokeWidth="2.5" />
      <line x1="14" y1="108" x2="92" y2="108" stroke={t.sign} strokeWidth="2.5" />
      <rect x="148" y="84" width="78" height="56" rx="4" fill={t.wallShade} stroke={t.sign} strokeWidth="3" />
      {patch.map((c, i) => (
        <rect key={i} x={154 + (i % 3) * 24} y={90 + Math.floor(i / 3) * 24} width="22" height="22" rx="3" fill={c} />
      ))}
      <Door t={t} />
    </>
  );
}

function AcademyArt({ t }) {
  return (
    <>
      <rect x="0" y="40" width={W} height={H - 40} fill={t.wall} stroke={t.sign} strokeOpacity=".3" strokeWidth="2" />
      <path d={`M-6 38 L${W / 2} 2 L${W + 6} 38 Z`} fill={t.roof} />
      <path d={`M24 34 L${W / 2} 10 L${W - 24} 34 Z`} fill={t.wall} />
      <circle cx={W / 2} cy="26" r="8" fill="#fff" stroke={t.sign} strokeWidth="2" />
      <path d={`M${W / 2} 21 V26 L${W / 2 + 4} 28`} stroke={t.sign} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <rect x="-6" y="38" width={W + 12} height="12" rx="2" fill={t.roof} />
      {[14, 62, 158, 206].map((x) => (
        <rect key={x} x={x} y="50" width="20" height={H - 62} rx="3" fill="#f6f1e6" stroke={t.wallShade} strokeWidth="2" />
      ))}
      {[38, 182].map((x) => (
        <path key={x} d={`M${x} 140 V96 a11 11 0 0 1 22 0 V140 Z`} fill="#bcd0ee" stroke={t.sign} strokeWidth="2.5" />
      ))}
      <path d={`M${W / 2 - 20} ${H - 12} V${H - 54} a20 20 0 0 1 40 0 V${H - 12} Z`} fill={t.sign} />
      <rect x="-8" y={H - 12} width={W + 16} height="12" rx="2" fill="#d4cebf" />
    </>
  );
}

function StudioArt({ t }) {
  return (
    <>
      <rect x="0" y="34" width={W} height={H - 34} rx="4" fill={t.wall} stroke={t.accent} strokeWidth="2.5" />
      <rect x="-6" y="14" width={W + 12} height="22" rx="4" fill={t.roof} />
      <rect x="6" y="30" width={W - 12} height="4" rx="2" fill={t.accent} />
      <rect x="12" y="62" width="80" height="62" rx="5" fill="#0b0a12" stroke={t.accent} strokeWidth="2.5" />
      <polygon points="40,78 40,108 66,93" fill={t.accent} />
      <rect x="166" y="42" width="56" height="16" rx="4" fill="#e11d48" />
      <text x="194" y="54" textAnchor="middle" className="dw-sign-text" fontSize="10" fill="#fff">
        ON AIR
      </text>
      <rect x="148" y="62" width="80" height="100" rx="4" fill="#211f33" stroke={t.accent} strokeOpacity=".6" strokeWidth="2" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <line key={i} x1="152" x2="224" y1={76 + i * 12} y2={76 + i * 12} stroke="#3a3752" strokeWidth="3" />
      ))}
      <Door t={t} fill="#0b0a12" glass="rgba(34,211,238,.4)" />
    </>
  );
}

const ART = {
  restaurant: RestaurantArt,
  boutique: BoutiqueArt,
  atelier: AtelierArt,
  academy: AcademyArt,
  studio: StudioArt,
};

function Plaque({ t, text, visited }) {
  const w = Math.min(220, 44 + text.length * 8);
  return (
    <g>
      <rect x={W / 2 - w / 2} y="-28" width={w} height="26" rx="8" fill={t.sign} stroke={t.accent} strokeWidth="2" />
      <text x={W / 2} y="-10" textAnchor="middle" className="dw-plaque-text" fill={t.signText}>
        {text}
      </text>
      {visited && (
        <g transform={`translate(${W / 2 + w / 2 - 4} -28)`}>
          <circle r="10" fill="#22a06b" stroke="#fff" strokeWidth="2" />
          <path d="M-4 0 L-1 3.5 L5 -3.5" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
}

const Building = memo(function Building({ p, near, visited }) {
  const t = THEMES[p.theme];
  const Art = ART[p.theme];
  return (
    <g
      className={`dw-building dw-building-${p.theme}${near ? ' is-near' : ''}`}
      transform={`translate(${p.x} ${p.y})`}
      style={{ '--b-accent': t.accent }}
    >
      <rect className="dw-near-outline" x="-10" y="-36" width={W + 20} height={H + 46} rx="14" />
      <ellipse cx={W / 2} cy={H + 4} rx={W * 0.54} ry="11" fill="rgba(0,0,0,.2)" />
      <Art t={t} />
      <Plaque t={t} text={truncate(p.label, 22)} visited={visited} />
      <ellipse className="dw-door-mark" cx={W / 2} cy={p.doorY - p.y} rx="30" ry="10" fill={t.accent} />
    </g>
  );
});

/* ----------------------------------- decor --------------------------------- */

const Decor = memo(function Decor({ d }) {
  const t = d.theme === 'hub' ? HUB_THEME : THEMES[d.theme];
  let art = null;
  if (d.kind === 'tree') {
    art = (
      <>
        <ellipse cx="0" cy="2" rx="22" ry="7" fill="rgba(0,0,0,.18)" />
        <rect x="-4" y="-26" width="8" height="28" rx="2" fill="#7a5638" />
        <circle cx="0" cy="-44" r="24" fill={t.leafDark} />
        <circle cx="-12" cy="-36" r="16" fill={t.leaf} />
        <circle cx="12" cy="-38" r="15" fill={t.leaf} />
        <circle cx="2" cy="-52" r="14" fill={t.leaf} />
      </>
    );
  } else if (d.kind === 'bush') {
    art = (
      <>
        <ellipse cx="0" cy="2" rx="20" ry="6" fill="rgba(0,0,0,.16)" />
        <ellipse cx="-9" cy="-6" rx="13" ry="10" fill={t.leafDark} />
        <ellipse cx="9" cy="-6" rx="13" ry="10" fill={t.leaf} />
        <ellipse cx="0" cy="-11" rx="12" ry="9" fill={t.leaf} />
      </>
    );
  } else if (d.kind === 'flowers') {
    const dots = [
      [-10, -4, t.accent],
      [0, -9, '#fff'],
      [10, -3, '#ffd166'],
      [-3, 0, '#fff'],
      [6, -10, t.accent],
    ];
    art = (
      <>
        <ellipse cx="0" cy="2" rx="16" ry="5" fill={t.leafDark} opacity=".55" />
        {dots.map(([x, y, c], i) => (
          <circle key={i} cx={x} cy={y} r="3.6" fill={c} stroke="rgba(0,0,0,.12)" strokeWidth="1" />
        ))}
      </>
    );
  } else if (d.kind === 'lamp') {
    art = (
      <>
        <circle className="dw-lamp-halo" cx="0" cy="-54" r="20" fill="#ffe9a6" opacity=".28" />
        <rect x="-2.5" y="-50" width="5" height="50" rx="2" fill="#3b3a4a" />
        <circle cx="0" cy="-54" r="7" fill="#ffe9a6" stroke="#3b3a4a" strokeWidth="2" />
      </>
    );
  } else if (d.kind === 'rock') {
    art = (
      <>
        <ellipse cx="0" cy="3" rx="15" ry="5" fill="rgba(0,0,0,.14)" />
        <path d="M-13 1 Q-14 -9 -5 -14 Q7 -20 14 -8 Q18 1 10 5 Z" fill="#a69e91" stroke="#7f796e" strokeWidth="1.5" />
        <path d="M-5 -14 Q0 -9 6 -11 L10 -7 Q2 -4 -6 -6 Z" fill="#c5bdac" />
      </>
    );
  }
  return <g transform={`translate(${d.x} ${d.y}) scale(${d.scale})`}>{art}</g>;
});

const Collectible = memo(function Collectible({ collectible, discovered }) {
  const t = collectible.theme === 'hub' ? HUB_THEME : THEMES[collectible.theme];
  return (
    <g
      className={`dw-collectible${discovered ? ' is-discovered' : ''}`}
      transform={`translate(${collectible.x} ${collectible.y})`}
    >
      <ellipse cx="0" cy="8" rx="18" ry="6" fill="rgba(0,0,0,.16)" />
      <circle className="dw-collectible-glow" r="13" fill={discovered ? '#22a06b' : t.accent} opacity={discovered ? 0.55 : 0.9} />
      {discovered ? (
        <path d="M-6 0 L-2 5 L7 -6" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <>
          <circle r="5" fill="#fff" />
          <circle r="20" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2" strokeDasharray="4 5" />
        </>
      )}
    </g>
  );
});

/* ----------------------------- static ground layer ------------------------- */

const StaticGround = memo(function StaticGround({ world, uid, title }) {
  const dots = `${uid}-dots`;
  const { hub } = world;
  return (
    <g>
      <defs>
        <pattern id={dots} width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="5" cy="6" r="1.3" fill="rgba(0,0,0,.08)" />
          <circle cx="19" cy="20" r="1.3" fill="rgba(0,0,0,.08)" />
        </pattern>
      </defs>
      <rect width={world.width} height={world.height} fill="#cfe4bf" />

      {world.districts.map((d) => (
        <g key={d.theme}>
          <rect x={d.ground.x} y={d.ground.y} width={d.ground.w} height={d.ground.h} rx="40" fill={THEMES[d.theme].ground} />
          <rect x={d.ground.x} y={d.ground.y} width={d.ground.w} height={d.ground.h} rx="40" fill={`url(#${dots})`} />
          <rect x={d.ground.x} y={d.ground.y} width={d.ground.w} height={d.ground.h} rx="40" fill="none" stroke="rgba(0,0,0,.12)" strokeWidth="3" />
        </g>
      ))}
      <rect x={hub.ground.x} y={hub.ground.y} width={hub.ground.w} height={hub.ground.h} rx="40" fill={HUB_THEME.ground} />
      <rect x={hub.ground.x} y={hub.ground.y} width={hub.ground.w} height={hub.ground.h} rx="40" fill={`url(#${dots})`} />

      {world.roads.map((r, i) => (
        <rect key={`re${i}`} x={r.x - 3} y={r.y - 3} width={r.w + 6} height={r.h + 6} rx="6" fill="#c8bca4" />
      ))}
      {world.roads.map((r, i) => (
        <rect key={`rf${i}`} x={r.x} y={r.y} width={r.w} height={r.h} fill="#ddd3c0" />
      ))}
      {world.roads.map((r, i) =>
        r.kind === 'boulevard-v' ? (
          <line key={`rl${i}`} className="dw-lane" x1={r.x + r.w / 2} y1={r.y} x2={r.x + r.w / 2} y2={r.y + r.h} />
        ) : r.kind === 'boulevard-h' ? (
          <line key={`rl${i}`} className="dw-lane" x1={r.x} y1={r.y + r.h / 2} x2={r.x + r.w} y2={r.y + r.h / 2} />
        ) : null
      )}

      {/* town square */}
      <circle cx={hub.cx} cy={hub.cy} r={hub.plazaR + 4} fill="#c8bca4" />
      <circle cx={hub.cx} cy={hub.cy} r={hub.plazaR} fill="#ece6d6" />
      <circle cx={hub.cx} cy={hub.cy} r={hub.plazaR - 26} fill="none" stroke="#d8cfba" strokeWidth="3" strokeDasharray="6 10" />
      <circle cx={hub.cx} cy={hub.cy} r={hub.fountainR + 8} fill="#cfc7b4" />
      <circle cx={hub.cx} cy={hub.cy} r={hub.fountainR} fill="#8ecae6" />
      <circle className="dw-ripple" cx={hub.cx} cy={hub.cy} r={hub.fountainR - 12} fill="none" stroke="#fff" strokeWidth="3" />
      <circle cx={hub.cx} cy={hub.cy} r="8" fill="#fff" />
      <text x={hub.cx} y={hub.cy - 96} textAnchor="middle" className="dw-hub-title">
        {title}
      </text>

      {world.signposts.map((s) => {
        const t = THEMES[s.theme];
        return (
          <g key={s.theme} transform={`translate(${s.x} ${s.y})`}>
            <rect x="-54" y="-14" width="108" height="28" rx="7" fill={t.sign} stroke={t.accent} strokeWidth="2" />
            <text x="0" y="5" textAnchor="middle" className="dw-sign-text" fill={t.signText}>
              {s.text}
            </text>
          </g>
        );
      })}

      {world.districts.map((d) => {
        const t = THEMES[d.theme];
        return (
          <g key={`b${d.theme}`}>
            <rect x={d.banner.x} y={d.banner.y} width={d.banner.w} height={d.banner.h} rx="10" fill={t.sign} stroke={t.accent} strokeWidth="3" />
            <text x={d.banner.x + d.banner.w / 2} y={d.banner.y + 26} textAnchor="middle" className="dw-banner-text" fill={t.signText}>
              {t.label.toUpperCase()}
            </text>
            {d.vacant && (
              <g>
                <rect x={d.vacant.x} y={d.vacant.y} width={d.vacant.w} height={d.vacant.h} rx="16" fill="rgba(255,255,255,.28)" stroke={t.accent} strokeWidth="3" strokeDasharray="14 10" />
                <text x={d.vacant.x + d.vacant.w / 2} y={d.vacant.y + d.vacant.h / 2 - 2} textAnchor="middle" className="dw-vacant-text" fill={t.accent}>
                  Coming soon
                </text>
                <text x={d.vacant.x + d.vacant.w / 2} y={d.vacant.y + d.vacant.h / 2 + 22} textAnchor="middle" className="dw-vacant-sub" fill={t.accent}>
                  A new building goes here
                </text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
});

/* -------------------------------- main component --------------------------- */

export default function WorldMap({
  world,
  visited,
  discoveries = {},
  nearId,
  depthIndex,
  facing,
  moving,
  playerColor,
  svgRef,
  playerRef,
  title = 'Digital World',
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');

  const nodes = world.entities.map((e) =>
    e.type === 'building' ? (
      <Building key={e.key} p={e.placement} near={nearId === e.id} visited={isVisited(visited, e.id)} />
    ) : e.type === 'collectible' ? (
      <Collectible key={e.key} collectible={e.collectible} discovered={isDiscovered(discoveries, e.id)} />
    ) : (
      <Decor key={e.key} d={e} />
    )
  );
  const idx = Math.max(0, Math.min(depthIndex, nodes.length));
  nodes.splice(
    idx,
    0,
    <Player key="player" groupRef={playerRef} facing={facing} moving={moving} color={playerColor} />
  );

  return (
    <svg ref={svgRef} className="dw-svg" role="img" aria-label={`Illustrated map: ${title}`}>
      <StaticGround world={world} uid={uid} title={title} />
      {nodes}
    </svg>
  );
}

/* ----------------------------------- minimap ------------------------------- */

export function MiniMap({ world, visited, discoveries = {}, dotRef }) {
  return (
    <svg className="dw-minimap-svg" viewBox={`0 0 ${world.width} ${world.height}`} role="img" aria-label="Mini map">
      <rect width={world.width} height={world.height} fill="#cfe4bf" />
      {world.districts.map((d) => (
        <rect key={d.theme} x={d.ground.x} y={d.ground.y} width={d.ground.w} height={d.ground.h} rx="40" fill={THEMES[d.theme].accent} fillOpacity=".45" />
      ))}
      <circle cx={world.hub.cx} cy={world.hub.cy} r={world.hub.plazaR} fill="#ece6d6" />
      {world.placements.map((p) => (
        <circle
          key={p.id}
          cx={p.cx}
          cy={p.y + p.h / 2}
          r="50"
          fill={isVisited(visited, p.id) ? THEMES[p.theme].accent : '#fff'}
          stroke={THEMES[p.theme].sign}
          strokeWidth="26"
        />
      ))}
      {world.collectibles.map((c) => (
        <circle
          key={c.id}
          cx={c.x}
          cy={c.y}
          r="26"
          fill={isDiscovered(discoveries, c.id) ? '#22a06b' : '#fff'}
          stroke={isDiscovered(discoveries, c.id) ? '#fff' : THEMES[c.theme]?.accent || HUB_THEME.accent}
          strokeWidth="12"
        />
      ))}
      <circle ref={dotRef} r="64" fill="#ff2e63" stroke="#fff" strokeWidth="24" />
    </svg>
  );
}