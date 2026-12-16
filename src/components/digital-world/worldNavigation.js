export const WORLD_SIZE = 96;

export const HOUSE_BOUNDS = {
  width: 42,
  depth: 30,
  left: -21,
  right: 21,
  front: 15,
  back: -15,
};

export const HOUSE_FURNITURE = [
  { center: [-8.2, 4.2], half: [4.8, 1.8] },
  { center: [8.2, 4.2], half: [4.8, 1.8] },
  { center: [-3.4, 8], half: [1.7, 1.55] },
  { center: [3.4, 8], half: [1.7, 1.55] },
  { center: [0, 1.4], half: [2.6, 1.5] },
  { center: [15, -8], half: [4.5, 1.8] },
  { center: [-16.5, -8], half: [1.2, 3.8] },
  { center: [16.5, 5], half: [1.2, 3.8] },
];

export const LOCATIONS = [
  { id: 'goomel', position: [-30, 0, -30], front: [0, 0, 1] },
  { id: 'pink-fashion', position: [0, 0, -30], front: [0, 0, 1] },
  { id: 'nardis-shop', position: [30, 0, -30], front: [0, 0, 1] },
  { id: 'summer-tutor', position: [-30, 0, 30], front: [0, 0, -1] },
  { id: 'personal-portfolio', position: [30, 0, 30], front: [0, 0, -1] },
];

export const PARKED_CAR = { position: [0, 0, -14], heading: 0 };

export const NPCS = [
  { id: 'cat-orange', label: 'Orange Cat', action: 'Pet cat', position: [-8, 21], radius: 1.15 },
  { id: 'cat-garden', label: 'Garden Cat', action: 'Pet cat', position: [23, -5], radius: 1.15 },
  { id: 'dog-square', label: 'Town Dog', action: 'Greet dog', position: [8, -21], radius: 1.25 },
  { id: 'dog-corner', label: 'Corner Dog', action: 'Greet dog', position: [-21, 6], radius: 1.25 },
];

export const TREE_OBSTACLES = [
  [-24, -7], [-24, 7], [-24, 23], [-24, -23],
  [24, -7], [24, 7], [24, 23], [24, -23],
  [-9, -24], [9, -24], [-9, 24], [9, 24],
];

export const BUILDINGS = LOCATIONS.map((location) => ({
  id: location.id,
  center: [location.position[0], location.position[2]],
  half: [4.8, 3.2],
  door: [
    location.position[0] + location.front[0] * 4.5,
    location.position[2] + location.front[2] * 4.5,
  ],
  approach: [
    location.position[0] + location.front[0] * 7.2,
    location.position[2] + location.front[2] * 7.2,
  ],
}));

export const ROAD_SEGMENTS = [
  { axis: 'h', position: -14, laneOffset: 2.8, halfWidth: 5.5 },
  { axis: 'h', position: 14, laneOffset: -2.8, halfWidth: 5.5 },
  { axis: 'v', position: -14, laneOffset: 2.8, halfWidth: 5.5 },
  { axis: 'v', position: 14, laneOffset: -2.8, halfWidth: 5.5 },
];

export const CAR_ROUTES = [
  {
    points: [[-14, -14], [-14, 14], [14, 14], [14, -14]],
    speed: 4.2,
    laneOffset: 2.8,
  },
  {
    points: [[14, -14], [14, 14], [-14, 14], [-14, -14]],
    speed: 3.6,
    laneOffset: 2.8,
  },
];

export function isOnRoad(x, z) {
  return ROAD_SEGMENTS.some((road) =>
    road.axis === 'h'
      ? Math.abs(z - road.position) < road.halfWidth
      : Math.abs(x - road.position) < road.halfWidth
  );
}

// Personal car forward axis is local +X. This vector is the matching world-space
// direction for the car model's heading convention (heading 0 = +X).
export function getCarForwardVector(heading) {
  return {
    x: Math.cos(heading),
    z: -Math.sin(heading),
  };
}

export function isBuildingBlocked(x, z, radius = 0.75) {
  return BUILDINGS.some((building) => {
    const dx = Math.abs(x - building.center[0]);
    const dz = Math.abs(z - building.center[1]);
    return dx < building.half[0] + radius && dz < building.half[1] + radius;
  });
}

export function isTreeBlocked(x, z, radius = 0.75) {
  return TREE_OBSTACLES.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 1.7 + radius);
}

export function isNpcBlocked(x, z, radius = 0.75) {
  return NPCS.some((npc) => Math.hypot(x - npc.position[0], z - npc.position[1]) < npc.radius + radius);
}

export function isInRiver(x, z) {
  return x > 39 && x < 49 && z > -48 && z < 48;
}

export function isWorldWalkable(x, z, radius = 0.75) {
  if (Math.abs(x) > WORLD_SIZE / 2 - radius || Math.abs(z) > WORLD_SIZE / 2 - radius) return false;
  if (isBuildingBlocked(x, z, radius)) return false;
  if (isTreeBlocked(x, z, radius)) return false;
  if (isNpcBlocked(x, z, radius)) return false;
  if (isInRiver(x, z) && !isBridgeWalkable(x, z)) return false;
  return true;
}

export function isBridgeWalkable(x, z) {
  return (Math.abs(z) < 7.5 && x >= 38.5 && x <= 49.5);
}

export function isHouseWalkable(x, z, radius = 0.72, doors = {}) {
  const { left, right, front, back } = HOUSE_BOUNDS;
  if (x < left + radius || x > right - radius || z < back + radius || z > front - radius) {
    if (doors.entrance && z >= front - 1.2 && z <= front + 1.2 && Math.abs(x) < 2.4) return true;
    return false;
  }

  if (Math.abs(x + 12.9) < 0.18 + radius) {
    if (!(z > -2.2 && z < 2.2) || !doors.workroom) return false;
  }
  if (Math.abs(x - 12.9) < 0.18 + radius) {
    if (!(z > -2.2 && z < 2.2) || !doors.gallery) return false;
  }

  return !HOUSE_FURNITURE.some(({ center, half }) => {
    const dx = Math.abs(x - center[0]);
    const dz = Math.abs(z - center[1]);
    if (dx > half[0] + radius || dz > half[1] + radius) return false;
    if (dx <= half[0] || dz <= half[1]) return true;
    const ox = dx - half[0];
    const oz = dz - half[1];
    return ox * ox + oz * oz <= radius * radius;
  });
}

export const DEVELOPER_UNIVERSE_STATIONS = [
  [-23, -5],
  [-15, -22],
  [15, -22],
  [23, -5],
  [0, 20],
];

export const DEVELOPER_UNIVERSE_TREES = [
  [-36, -30], [-36, 10], [-31, 29], [-20, 36],
  [36, -30], [36, 10], [31, 29], [20, 36],
];

export function isDeveloperUniverseWalkable(x, z, radius = 0.72) {
  if (Math.abs(x) > 64 - radius || Math.abs(z) > 64 - radius) return false;
  if (isDeveloperUniverseHouseBlocked(x, z, radius)) return false;
  if (isDeveloperUniverseWater(x, z)) return false;
  if (isDeveloperUniverseHorseBlocked(x, z, radius)) return false;

  const pavilionX = Math.abs(x) <= 15 + radius;
  const pavilionZ = z >= -41 - radius && z <= -27 + radius;
  if (pavilionX && pavilionZ && !(Math.abs(x) < 3.2 + radius && z > -27)) return false;

  for (const [cx, cz] of DEVELOPER_UNIVERSE_STATIONS) {
    const dx = Math.abs(x - cx);
    const dz = Math.abs(z - cz);
    if (dx <= 3.1 + radius && dz <= 2.2 + radius) return false;
  }

  for (const [tx, tz] of DEVELOPER_UNIVERSE_TREES) {
    if (Math.hypot(x - tx, z - tz) < 2.2 + radius) return false;
  }
  return true;
}

export function isDeveloperUniverseRoad(x, z) {
  return Math.abs(z - 10) < 4 || Math.abs(x) < 4;
}

export const DEVELOPER_UNIVERSE_HOUSES = [
  [-52, -46, 5, 4.5],
  [-38, -50, 6, 5],
  [-20, -54, 5, 4.5],
  [20, -54, 5.5, 4.5],
  [38, -50, 6, 5],
  [52, -46, 5, 4.5],
  [-58, 32, 5, 4.5],
  [58, 32, 5, 4.5],
];

export function isDeveloperUniverseHouseBlocked(x, z, radius = 0.72) {
  return DEVELOPER_UNIVERSE_HOUSES.some(([cx, cz, hw, hd]) => {
    const dx = Math.abs(x - cx);
    const dz = Math.abs(z - cz);
    if (dx > hw + radius || dz > hd + radius) return false;
    if (dx <= hw || dz <= hd) return true;
    const ox = dx - hw;
    const oz = dz - hd;
    return ox * ox + oz * oz <= radius * radius;
  });
}

export function isDeveloperUniverseWater(x, z) {
  return Math.hypot(x - -46, z - 42) < 9;
}

export function isDeveloperUniverseHorseBlocked(x, z, radius = 0.72) {
  return Math.hypot(x - 44, z - -18) < 3.2 + radius;
}
