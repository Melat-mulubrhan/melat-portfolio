/**
 * layout.js
 * World geometry, theme palettes and collision helpers.
 * Pure JavaScript (no React). Everything is derived from the normalized
 * projects array, so adding a project never needs a manual coordinate.
 */

export const THEME_ORDER = ['restaurant', 'boutique', 'atelier', 'academy', 'studio'];

export const THEMES = {
  restaurant: {
    id: 'restaurant',
    label: 'Restaurant Quarter',
    short: 'Restaurant',
    ground: '#f0dfc0',
    wall: '#fbebd3',
    wallShade: '#e9cfa6',
    roof: '#b8412d',
    accent: '#ea6a3c',
    sign: '#3a2416',
    signText: '#fff3df',
    leaf: '#6f9a4d',
    leafDark: '#557a3a',
    decor: ['tree', 'bush', 'flowers', 'rock'],
  },
  boutique: {
    id: 'boutique',
    label: 'Boutique Row',
    short: 'Boutique',
    ground: '#f7e1e9',
    wall: '#fff1f5',
    wallShade: '#f1cddb',
    roof: '#c2548a',
    accent: '#e8789f',
    sign: '#5a2142',
    signText: '#ffeef5',
    leaf: '#7fae6a',
    leafDark: '#628f50',
    decor: ['tree', 'flowers', 'flowers', 'bush'],
  },
  atelier: {
    id: 'atelier',
    label: 'Atelier Gardens',
    short: 'Atelier',
    ground: '#e3ead6',
    wall: '#f7f2e4',
    wallShade: '#e2d9c0',
    roof: '#6d8f68',
    accent: '#d98c4a',
    sign: '#2e3d2f',
    signText: '#f4f1e3',
    leaf: '#7da66a',
    leafDark: '#5f8a52',
    decor: ['tree', 'bush', 'flowers'],
  },
  academy: {
    id: 'academy',
    label: 'Academy Campus',
    short: 'Academy',
    ground: '#dde4f0',
    wall: '#ece8dc',
    wallShade: '#cfc8b6',
    roof: '#3d5788',
    accent: '#5b82c9',
    sign: '#1c2b4c',
    signText: '#eef2fb',
    leaf: '#6a9a58',
    leafDark: '#4f7a42',
    decor: ['tree', 'tree', 'bush', 'lamp'],
  },
  studio: {
    id: 'studio',
    label: 'Studio Lot',
    short: 'Studio',
    ground: '#35324a',
    wall: '#2b2940',
    wallShade: '#1d1b2e',
    roof: '#14131f',
    accent: '#22d3ee',
    sign: '#0e0d17',
    signText: '#22d3ee',
    leaf: '#4f9a86',
    leafDark: '#37786a',
    decor: ['lamp', 'lamp', 'bush', 'tree'],
  },
};

export const HUB_THEME = {
  id: 'hub',
  label: 'Town Square',
  short: 'Square',
  ground: '#d6e8c3',
  accent: '#ea6a3c',
  leaf: '#6f9a4d',
  leafDark: '#557a3a',
  decor: ['tree', 'bush', 'flowers', 'lamp'],
};

export const LAYOUT = {
  // Slot = the space reserved for one building inside a district.
  slotW: 360,
  slotH: 320,
  buildingW: 260,
  buildingH: 190,
  buildingOffset: 20, // building top, relative to slot top
  streetOffset: 215, // street top, relative to slot top
  streetH: 64,
  doorOffset: 230, // interaction point, relative to slot top
  // District cell
  headerH: 110,
  footerPad: 70,
  sidePad: 70,
  maxCols: 3,
  minCellW: 900,
  minCellH: 720,
  edgeInset: 45,
  boulevardW: 90,
  hubRoadW: 70,
  plazaR: 230,
  fountainR: 46,
  // Player
  playerRadius: 14,
  interactRadius: 95,
  walkSpeed: 230,
  runSpeed: 350,
  // Camera
  viewHeight: 620,
  minViewWidth: 560,
};

// Districts sit on a 3 x 2 grid; the town square is the bottom-middle cell.
const DISTRICT_CELLS = {
  restaurant: { col: 0, row: 0 },
  boutique: { col: 1, row: 0 },
  atelier: { col: 2, row: 0 },
  academy: { col: 0, row: 1 },
  studio: { col: 2, row: 1 },
};
const HUB_CELL = { col: 1, row: 1 };

/* ------------------------------ small helpers ----------------------------- */

const inflate = (r, d) => ({ x: r.x - d, y: r.y - d, w: r.w + d * 2, h: r.h + d * 2 });
const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const colsFor = (n) => (n <= 3 ? n : n === 4 ? 2 : 3);

const ARROWS = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'];
function arrowFor(dx, dy) {
  const step = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
  return ARROWS[(step + 8) % 8];
}

function makeDecor(id, kind, theme, x, y, scale) {
  const item = { type: 'decor', key: `d:${id}`, id, kind, theme, x, y, scale, baseY: y };
  let obstacle = null;
  if (kind === 'tree') {
    obstacle = { type: 'rect', x: x - 11 * scale, y: y - 14 * scale, w: 22 * scale, h: 14 * scale };
  } else if (kind === 'lamp') {
    obstacle = { type: 'rect', x: x - 5, y: y - 8, w: 10, h: 8 };
  } else if (kind === 'rock') {
    obstacle = { type: 'circle', x, y: y - 4, r: 10 * scale };
  }
  return { item, obstacle };
}

function scatterDecor({ id, theme, area, count, rng, kinds, avoidRects, avoidCircles, existing, obstacles }) {
  const out = [];
  const tries = count * 40;
  for (let i = 0; i < tries && out.length < count; i++) {
    const x = area.x + rng() * area.w;
    const y = area.y + rng() * area.h;
    if (avoidRects.some((r) => inRect(x, y, r))) continue;
    if (avoidCircles.some((c) => Math.hypot(x - c.x, y - c.y) < c.r)) continue;
    if (existing.some((d) => Math.hypot(d.x - x, d.y - y) < 56)) continue;
    const kind = kinds[Math.floor(rng() * kinds.length)];
    const scale = 0.85 + rng() * 0.4;
    const { item, obstacle } = makeDecor(`${id}-${out.length}`, kind, theme, x, y, scale);
    out.push(item);
    existing.push(item);
    if (obstacle) obstacles.push(obstacle);
  }
  return out;
}

/* -------------------------------- buildWorld ------------------------------ */

/**
 * @param {Array} projects normalized projects (see projectUtils.normalizeProjects)
 */
export function buildWorld(projects) {
  const L = LAYOUT;
  const byTheme = Object.fromEntries(THEME_ORDER.map((t) => [t, []]));
  for (const p of projects) if (byTheme[p.theme]) byTheme[p.theme].push(p);

  // Every cell shares one size, driven by the biggest district.
  let maxCols = 1;
  let maxRows = 1;
  for (const t of THEME_ORDER) {
    const n = byTheme[t].length;
    if (!n) continue;
    const c = colsFor(n);
    maxCols = Math.max(maxCols, c);
    maxRows = Math.max(maxRows, Math.ceil(n / c));
  }
  const cellW = Math.max(L.minCellW, maxCols * L.slotW + L.sidePad * 2);
  const cellH = Math.max(L.minCellH, L.headerH + maxRows * L.slotH + L.footerPad);
  const width = cellW * 3;
  const height = cellH * 2;

  const placements = [];
  const placementById = new Map();
  const districts = [];
  const roads = [];
  const obstacles = [];

  for (const theme of THEME_ORDER) {
    const pos = DISTRICT_CELLS[theme];
    const cell = { x: pos.col * cellW, y: pos.row * cellH, w: cellW, h: cellH };
    const items = byTheme[theme];
    const n = items.length;
    const cols = colsFor(n);
    const rows = n ? Math.ceil(n / cols) : 0;
    const district = {
      theme,
      cell,
      ground: inflate(cell, -L.edgeInset),
      banner: { x: cell.x + cellW / 2 - 150, y: cell.y + 48, w: 300, h: 40 },
      count: n,
      vacant: null,
    };
    const streetRows = new Set();

    items.forEach((project, i) => {
      const row = Math.floor(i / cols);
      const col = i % cols;
      const inRow = row === rows - 1 ? n - row * cols : cols;
      const sx = cell.x + (cellW - inRow * L.slotW) / 2 + col * L.slotW;
      const sy = cell.y + L.headerH + row * L.slotH;
      const bx = sx + (L.slotW - L.buildingW) / 2;
      const by = sy + L.buildingOffset;
      const placement = {
        id: project.id,
        theme,
        label: project.buildingName,
        x: bx,
        y: by,
        w: L.buildingW,
        h: L.buildingH,
        cx: sx + L.slotW / 2,
        doorX: sx + L.slotW / 2,
        doorY: sy + L.doorOffset,
        baseY: by + L.buildingH,
        slot: { row, col },
      };
      placements.push(placement);
      placementById.set(project.id, placement);
      obstacles.push({ type: 'rect', x: bx + 4, y: by, w: L.buildingW - 8, h: L.buildingH });
      if (!streetRows.has(row)) {
        streetRows.add(row);
        roads.push({ kind: 'street', x: cell.x, y: sy + L.streetOffset, w: cellW, h: L.streetH });
      }
    });

    if (!n) {
      district.vacant = { x: cell.x + cellW / 2 - 170, y: cell.y + L.headerH + 30, w: 340, h: 210 };
    }
    districts.push(district);
  }

  // Town square (hub)
  const hubCell = { x: HUB_CELL.col * cellW, y: HUB_CELL.row * cellH, w: cellW, h: cellH };
  const hub = {
    cell: hubCell,
    cx: hubCell.x + cellW / 2,
    cy: hubCell.y + cellH / 2,
    plazaR: L.plazaR,
    fountainR: L.fountainR,
    ground: inflate(hubCell, -L.edgeInset),
  };
  obstacles.push({ type: 'circle', x: hub.cx, y: hub.cy, r: L.fountainR });

  // Boulevards on the cell boundaries + a crossroad through the hub.
  roads.push({ kind: 'boulevard-v', x: cellW - L.boulevardW / 2, y: 0, w: L.boulevardW, h: height });
  roads.push({ kind: 'boulevard-v', x: cellW * 2 - L.boulevardW / 2, y: 0, w: L.boulevardW, h: height });
  roads.push({ kind: 'boulevard-h', x: 0, y: cellH - L.boulevardW / 2, w: width, h: L.boulevardW });
  roads.push({ kind: 'hub', x: hub.cx - L.hubRoadW / 2, y: hubCell.y, w: L.hubRoadW, h: cellH });
  roads.push({ kind: 'hub', x: hubCell.x, y: hub.cy - L.hubRoadW / 2, w: cellW, h: L.hubRoadW });

  // Signposts in the square, one per district, pointing toward it.
  const signposts = districts.map((d) => {
    const dx = d.cell.x + cellW / 2 - hub.cx;
    const dy = d.cell.y + cellH / 2 - hub.cy;
    const len = Math.hypot(dx, dy) || 1;
    return {
      theme: d.theme,
      x: hub.cx + (dx / len) * 175,
      y: hub.cy + (dy / len) * 175,
      text: `${arrowFor(dx, dy)} ${THEMES[d.theme].short}`,
    };
  });

  // Decoration, seeded so the scenery stays stable between visits.
  const avoidRects = [];
  for (const p of placements) {
    avoidRects.push({ x: p.x - 36, y: p.y - 44, w: p.w + 72, h: p.h + 74 });
  }
  for (const r of roads) avoidRects.push(inflate(r, r.kind === 'street' || r.kind === 'hub' ? 30 : 40));
  for (const d of districts) {
    avoidRects.push(inflate(d.banner, 24));
    if (d.vacant) avoidRects.push(inflate(d.vacant, 30));
  }
  const avoidCircles = [{ x: hub.cx, y: hub.cy, r: L.plazaR + 50 }];
  const existing = [];
  const decor = [];

  for (const d of districts) {
    const rng = mulberry32(hashString(`decor:${d.theme}`));
    decor.push(
      ...scatterDecor({
        id: d.theme,
        theme: d.theme,
        area: inflate(d.cell, -(L.edgeInset + 22)),
        count: d.count ? Math.min(26, 9 + d.count * 3) : 12,
        rng,
        kinds: THEMES[d.theme].decor,
        avoidRects,
        avoidCircles,
        existing,
        obstacles,
      })
    );
  }
  decor.push(
    ...scatterDecor({
      id: 'hub',
      theme: 'hub',
      area: inflate(hubCell, -(L.edgeInset + 22)),
      count: 22,
      rng: mulberry32(hashString('decor:hub')),
      kinds: HUB_THEME.decor,
      avoidRects,
      avoidCircles,
      existing,
      obstacles,
    })
  );

  const collectibles = districts.map((d, index) => ({
    id: `discovery-${d.theme}`,
    theme: d.theme,
    label: `${THEMES[d.theme].short} keepsake`,
    x: d.cell.x + d.cell.w * (index % 2 === 0 ? 0.18 : 0.82),
    y: d.cell.y + d.cell.h * 0.82,
  }));
  collectibles.push(
    { id: 'discovery-fountain', theme: 'hub', label: 'Fountain wish', x: hub.cx - 150, y: hub.cy + 20 },
    { id: 'discovery-garden', theme: 'hub', label: 'Garden trail', x: hub.cx + 150, y: hub.cy + 20 },
    { id: 'discovery-compass', theme: 'hub', label: 'Traveller compass', x: hub.cx, y: hub.cy - 180 }
  );

  // Depth-sorted drawable things (buildings + decor).
  const entities = [
    ...placements.map((p) => ({ type: 'building', key: `b:${p.id}`, id: p.id, baseY: p.baseY, placement: p })),
    ...decor,
    ...collectibles.map((c) => ({ type: 'collectible', key: `c:${c.id}`, id: c.id, baseY: c.y + 8, collectible: c })),
  ].sort((a, b) => a.baseY - b.baseY || (a.key < b.key ? -1 : 1));

  return {
    width,
    height,
    cellW,
    cellH,
    districts,
    hub,
    placements,
    placementById,
    roads,
    obstacles,
    entities,
    collectibles,
    entityBaseYs: entities.map((e) => e.baseY),
    signposts,
    spawn: { x: hub.cx, y: hub.cy + 150 },
  };
}

/* ------------------------------ collision / queries ----------------------- */

export function isBlocked(world, x, y, r = LAYOUT.playerRadius) {
  if (x < r || y < r || x > world.width - r || y > world.height - r) return true;
  for (const o of world.obstacles) {
    if (o.type === 'rect') {
      const cx = Math.max(o.x, Math.min(x, o.x + o.w));
      const cy = Math.max(o.y, Math.min(y, o.y + o.h));
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy < r * r) return true;
    } else if (Math.hypot(x - o.x, y - o.y) < o.r + r) {
      return true;
    }
  }
  return false;
}

/** Moves on each axis separately so the player slides along walls. */
export function moveWithCollision(world, x, y, dx, dy, r = LAYOUT.playerRadius) {
  let nx = x + dx;
  if (isBlocked(world, nx, y, r)) nx = x;
  let ny = y + dy;
  if (isBlocked(world, nx, ny, r)) ny = y;
  return { x: nx, y: ny };
}

export function findNearestPlacement(world, x, y, radius = LAYOUT.interactRadius) {
  let best = null;
  let bestDist = radius;
  for (const p of world.placements) {
    const d = Math.hypot(x - p.doorX, y - p.doorY);
    if (d <= bestDist) {
      best = p;
      bestDist = d;
    }
  }
  return best;
}

/** Number of entities drawn *behind* a player standing at y. */
export function getDepthIndex(sortedBaseYs, y) {
  let lo = 0;
  let hi = sortedBaseYs.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sortedBaseYs[mid] <= y) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** A free spot on the street right in front of a building's door. */
export function standPoint(placement) {
  return { x: placement.doorX, y: placement.doorY + 20 };
}