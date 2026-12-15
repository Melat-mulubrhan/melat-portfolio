export const WORLD_SIZE = 96;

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
