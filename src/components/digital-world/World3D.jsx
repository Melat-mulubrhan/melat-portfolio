import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls, RoundedBox, Sky } from '@react-three/drei';
import { isWorldWalkable, NPCS, PARKED_CAR } from './worldNavigation.js';

const MAP_LIMIT = 48;
const HOUSE = { width: 42, depth: 30, wallHeight: 7.2 };

const CITY_BUILDINGS = [
  { id: 'cafe', position: [-38, 0, -34], size: [13, 8, 10], color: '#b9a17e' },
  { id: 'studio', position: [38, 0, -34], size: [13, 8, 10], color: '#7c8794' },
  { id: 'library', position: [-38, 0, 34], size: [14, 9, 11], color: '#8d9d82' },
  { id: 'gallery', position: [38, 0, 34], size: [14, 9, 11], color: '#9a7f70' },
];

const TREE_POSITIONS = [
  [-28, -13], [-28, 13], [-18, -28], [-18, 28],
  [28, -13], [28, 13], [18, -28], [18, 28],
  [-43, 7], [43, -7], [-7, -42], [7, 42],
];

const PROJECT_LAYOUT = [
  { id: 'goomel', position: [-20.55, 3.45, 8.2], size: [5.3, 3.8], rotation: Math.PI / 2 },
  { id: 'pink-fashion', position: [-20.55, 3.45, -4.2], size: [5.3, 3.8], rotation: Math.PI / 2 },
  { id: 'nardis-shop', position: [-20.55, 3.45, -11.2], size: [5.3, 3.8], rotation: Math.PI / 2 },
  { id: 'summer-tutor', position: [20.55, 3.45, 7.2], size: [5.3, 3.8], rotation: -Math.PI / 2 },
  { id: 'personal-portfolio', position: [20.55, 3.45, -7], size: [5.3, 3.8], rotation: -Math.PI / 2 },
];

const FURNITURE_OBSTACLE = [
  [-8.2, 4.2, 4.8, 1.8],
  [8.2, 4.2, 4.8, 1.8],
  [-3.4, 8, 1.7, 1.55],
  [3.4, 8, 1.7, 1.55],
  [0, 1.4, 2.6, 1.5],
  [15, -8, 4.5, 1.8],
  [-16.5, -8, 1.2, 3.8],
  [16.5, 5, 1.2, 3.8],
  [-17.8, 11, 1.1, 1.1],
  [17.8, 11, 1.1, 1.1],
];

function circleRectOverlap(x, z, cx, cz, hw, hd, radius) {
  const dx = Math.abs(x - cx);
  const dz = Math.abs(z - cz);
  if (dx > hw + radius || dz > hd + radius) return false;
  if (dx <= hw || dz <= hd) return true;
  const ox = dx - hw;
  const oz = dz - hd;
  return ox * ox + oz * oz <= radius * radius;
}

function isHousePositionBlocked(x, z, radius = 0.72, entranceOpen = false, workroomOpen = false, galleryOpen = false) {
  if (Math.abs(x) > HOUSE.width / 2 - radius || Math.abs(z) > HOUSE.depth / 2 - radius) {
    if (entranceOpen && Math.abs(z - HOUSE.depth / 2) < 1.2 && Math.abs(x) < 2.4) return false;
    return true;
  }

  if (Math.abs(x + 12.9) < 0.18 + radius) {
    if (!(z > -2.2 && z < 2.2) || !workroomOpen) return true;
  }
  if (Math.abs(x - 12.9) < 0.18 + radius) {
    if (!(z > -2.2 && z < 2.2) || !galleryOpen) return true;
  }
  return FURNITURE_OBSTACLE.some(([cx, cz, hw, hd]) =>
    circleRectOverlap(x, z, cx, cz, hw, hd, radius)
  );
}

function isCityPositionBlocked(x, z, radius = 0.72) {
  if (Math.abs(x) > MAP_LIMIT - radius || Math.abs(z) > MAP_LIMIT - radius) return true;

  const houseLeft = -HOUSE.width / 2;
  const houseRight = HOUSE.width / 2;
  const houseFront = HOUSE.depth / 2;
  const houseBack = -HOUSE.depth / 2;
  if (x > houseLeft - radius && x < houseRight + radius &&
      z > houseBack - radius && z < houseFront + radius) {
    if (z > houseFront - radius - 4 && Math.abs(x) < 2.5 + radius) return false;
    return true;
  }

  for (const building of CITY_BUILDINGS) {
    if (circleRectOverlap(x, z, building.position[0], building.position[2],
      building.size[0] / 2, building.size[2] / 2, radius)) return true;
  }
  for (const [tx, tz] of TREE_POSITIONS) {
    if (Math.hypot(x - tx, z - tz) < 1.55 + radius) return true;
  }
  return false;
}

function Wall({ position, size, color = '#d8cfbf' }) {
  return (
    <mesh castShadow receiveShadow position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.78} />
    </mesh>
  );
}

function Door({ position, rotation = 0, open = false, accent = '#75513a' }) {
  const pivot = useRef();
  useFrame((_, dt) => {
    if (!pivot.current) return;
    const target = open ? -Math.PI * 0.72 : 0;
    pivot.current.rotation.y = THREE.MathUtils.lerp(
      pivot.current.rotation.y,
      target,
      1 - Math.pow(0.0008, dt)
    );
  });
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow position={[0, 3.2, 0]}>
        <boxGeometry args={[4.8, 6.4, 0.24]} />
        <meshStandardMaterial color="#bdb19e" roughness={0.72} />
      </mesh>
      <group ref={pivot} position={[-2, 0, 0.15]}>
        <RoundedBox args={[3.85, 5.12, 0.18]} radius={0.12} smoothness={3} position={[2, 2.56, 0]} castShadow>
          <meshStandardMaterial color={accent} roughness={0.42} metalness={0.08} />
        </RoundedBox>
        <mesh position={[3.42, 2.56, 0.16]} castShadow>
          <sphereGeometry args={[0.11, 16, 12]} />
          <meshStandardMaterial color="#d5bd75" metalness={0.72} roughness={0.22} />
        </mesh>
      </group>
    </group>
  );
}

function Window({ position, rotation = 0, night = false }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow>
        <boxGeometry args={[5.2, 4.2, 0.18]} />
        <meshStandardMaterial color="#ede7da" roughness={0.58} />
      </mesh>
      <mesh position={[0, 0, 0.12]}>
        <planeGeometry args={[4.55, 3.55]} />
        <meshStandardMaterial color={night ? '#314a70' : '#90bac6'} emissive={night ? '#718eb8' : '#000'} emissiveIntensity={night ? 0.35 : 0} />
      </mesh>
      {[-1.15, 1.15].map((x) => (
        <mesh key={x} position={[x, 0, 0.22]}>
          <boxGeometry args={[0.12, 3.6, 0.08]} />
          <meshStandardMaterial color="#f5f1e7" />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.22]}>
        <boxGeometry args={[4.58, 0.12, 0.08]} />
        <meshStandardMaterial color="#f5f1e7" />
      </mesh>
      {[-1.75, 1.75].map((x) => (
        <mesh key={x} position={[x, -2.05, 0.2]} rotation={[0, 0, x > 0 ? -0.12 : 0.12]}>
          <boxGeometry args={[1.7, 1.9, 0.08]} />
          <meshStandardMaterial color="#9c7863" roughness={0.86} />
        </mesh>
      ))}
    </group>
  );
}

function Plant({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.62, 0.48, 1.1, 18]} />
        <meshStandardMaterial color="#8a6042" roughness={0.82} />
      </mesh>
      {[[-0.48, 1.4, 0.2, -0.45], [0.48, 1.38, -0.12, 0.45], [-0.18, 1.95, 0.05, -0.18], [0.22, 1.82, -0.24, 0.22], [0, 1.55, 0, 0]].map(([x, y, z, r], i) => (
        <mesh key={i} castShadow position={[x, y, z]} rotation={[0.25, 0, r]}>
          <sphereGeometry args={[0.62, 12, 8]} />
          <meshStandardMaterial color={i % 2 ? '#557b4a' : '#71965a'} roughness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

function Sofa({ position, color = '#9d8265' }) {
  return (
    <group position={position}>
      <RoundedBox args={[8.2, 1.7, 3]} radius={0.38} smoothness={5} position={[0, 0.95, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.72} />
      </RoundedBox>
      <RoundedBox args={[8.2, 2.5, 0.55]} radius={0.28} smoothness={5} position={[0, 2.15, -1.22]} castShadow>
        <meshStandardMaterial color={color} roughness={0.72} />
      </RoundedBox>
      {[-3.85, 3.85].map((x) => (
        <RoundedBox key={x} args={[0.48, 2.2, 3.1]} radius={0.22} smoothness={4} position={[x, 1.35, 0]} castShadow>
          <meshStandardMaterial color={color} roughness={0.72} />
        </RoundedBox>
      ))}
    </group>
  );
}

function Armchair({ position, rotation = 0, color = '#65777d' }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RoundedBox args={[3.2, 2.1, 2.7]} radius={0.32} smoothness={5} position={[0, 1.15, 0]} castShadow>
        <meshStandardMaterial color={color} roughness={0.68} />
      </RoundedBox>
      <RoundedBox args={[3.2, 2.2, 0.55]} radius={0.26} smoothness={5} position={[0, 2.35, -1.05]} castShadow>
        <meshStandardMaterial color={color} roughness={0.68} />
      </RoundedBox>
    </group>
  );
}

function CoffeeTable({ position }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 1.2, 0]}><cylinderGeometry args={[2.4, 2.4, 0.18, 32]} /><meshStandardMaterial color="#a67c52" roughness={0.38} /></mesh>
      {[[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2]].map(([x, z], i) => (
        <mesh key={i} castShadow position={[x, 0.6, z]}><cylinderGeometry args={[0.08, 0.13, 1.2, 12]} /><meshStandardMaterial color="#3a3028" /></mesh>
      ))}
      <mesh castShadow position={[0.4, 1.48, 0]}><boxGeometry args={[1.25, 0.09, 0.82]} /><meshStandardMaterial color="#e7dec9" /></mesh>
      <mesh castShadow position={[1.15, 1.52, -0.2]}><sphereGeometry args={[0.28, 16, 12]} /><meshStandardMaterial color="#6f8e67" /></mesh>
    </group>
  );
}

function Rug({ position, size = [10, 7], color = '#b8a58b' }) {
  return (
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[position[0], 0.018, position[1]]}>
      <planeGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.92} />
    </mesh>
  );
}

function Fireplace({ position }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 1.7, 0]}>
        <boxGeometry args={[7.2, 3.4, 1.25]} />
        <meshStandardMaterial color="#9b8a75" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.15, 0.65]}>
        <planeGeometry args={[3.5, 2]} />
        <meshStandardMaterial color="#241d18" roughness={0.7} />
      </mesh>
      <mesh position={[0, 3.55, 0]}>
        <boxGeometry args={[7.8, 0.38, 1.55]} />
        <meshStandardMaterial color="#b3a58f" roughness={0.72} />
      </mesh>
      {[-1.25, -0.42, 0.42, 1.25].map((x) => (
        <mesh key={x} position={[x, 0.16, 0.66]} rotation={[0, 0, x * 0.2]}>
          <boxGeometry args={[0.18, 0.18, 0.8]} />
          <meshStandardMaterial color="#5a3927" />
        </mesh>
      ))}
    </group>
  );
}

function Curtains({ position, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[-2.25, 2.25].map((x) => (
        <mesh key={x} castShadow position={[x, 0, 0.18]}>
          <boxGeometry args={[1.3, 4.8, 0.12]} />
          <meshStandardMaterial color="#d5c4a5" roughness={0.78} />
        </mesh>
      ))}
      <mesh position={[0, 2.55, 0.2]}>
        <cylinderGeometry args={[0.06, 0.06, 5.2, 12]} />
        <meshStandardMaterial color="#4b4034" metalness={0.35} roughness={0.42} />
      </mesh>
    </group>
  );
}

function Bookshelf({ position, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow position={[0, 3.2, 0]}><boxGeometry args={[7, 6.4, 1.1]} /><meshStandardMaterial color="#4b3528" roughness={0.78} /></mesh>
      {[1.2, 3.2, 5.2].map((y) => <mesh key={y} position={[0, y, 0.58]}><boxGeometry args={[6.7, 0.16, 0.25]} /><meshStandardMaterial color="#7d5a40" /></mesh>)}
      {[0.7, 1.9, 3.1, 4.3].map((x, xi) => [1.55, 3.55, 5.55].map((y, yi) => (
        <mesh key={`${xi}-${yi}`} castShadow position={[x, y, 0.62]}><boxGeometry args={[0.34, 0.9 + ((x + y) % 1) * 0.35, 0.25]} /><meshStandardMaterial color={['#b75f48', '#667a68', '#d5b678', '#5d6f8b'][(xi + yi) % 4]} /></mesh>
      )))}
    </group>
  );
}

function Workstation({ position, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <RoundedBox args={[8.4, 0.32, 3.4]} radius={0.12} smoothness={4} position={[0, 2.1, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#5a4a3d" roughness={0.42} />
      </RoundedBox>
      {[[-3.5, -1.2], [3.5, -1.2], [-3.5, 1.2], [3.5, 1.2]].map(([x, z], i) => (
        <mesh key={i} castShadow position={[x, 1, z]}><boxGeometry args={[0.22, 2, 0.22]} /><meshStandardMaterial color="#272c32" metalness={0.35} roughness={0.45} /></mesh>
      ))}
      <RoundedBox args={[5.2, 3.15, 0.18]} radius={0.18} smoothness={5} position={[0, 3.75, -0.75]} rotation={[-0.08, 0, 0]} castShadow>
        <meshStandardMaterial color="#171b22" metalness={0.22} roughness={0.22} />
      </RoundedBox>
      <mesh position={[0, 3.75, -0.64]}><planeGeometry args={[4.82, 2.78]} /><meshStandardMaterial color="#22384a" emissive="#365f78" emissiveIntensity={0.55} /></mesh>
      <mesh castShadow position={[0, 2.35, 0.95]}><boxGeometry args={[3.2, 0.12, 1.05]} /><meshStandardMaterial color="#ded7ca" roughness={0.45} /></mesh>
    </group>
  );
}

function ProfilePortrait() {
  return (
    <group position={[0, 5.45, -14.66]}>
      <mesh castShadow position={[0, 0, -0.08]}><cylinderGeometry args={[2.7, 2.7, 0.18, 48]} /><meshStandardMaterial color="#8b744f" metalness={0.32} roughness={0.34} /></mesh>
      <mesh position={[0, 0, 0.03]}><ringGeometry args={[2.18, 2.52, 48]} /><meshStandardMaterial color="#d5c18f" metalness={0.48} roughness={0.28} /></mesh>
      <mesh position={[0, 0, 0.16]}><circleGeometry args={[2.05, 48]} /><meshStandardMaterial color="#dfe6e2" roughness={0.45} /></mesh>
    </group>
  );
}

function ProjectFrame({ project, layout, onOpen }) {
  if (!project) return null;
  return (
    <group position={layout.position} rotation={[0, layout.rotation, 0]}>
      <RoundedBox args={[5.65, 4.15, 0.28]} radius={0.12} smoothness={4} position={[0, 0, -0.08]} castShadow>
        <meshStandardMaterial color="#3f3328" roughness={0.38} metalness={0.12} />
      </RoundedBox>
      <mesh position={[0, 0, 0.08]} onClick={() => onOpen(project.id)}>
        <planeGeometry args={[5.05, 3.55]} />
        <meshStandardMaterial color="#c4ad82" roughness={0.55} emissive="#8d7350" emissiveIntensity={0.08} />
      </mesh>
      <mesh position={[0, 2.45, 0.16]}><sphereGeometry args={[0.14, 12, 8]} /><meshStandardMaterial color="#fff0bc" emissive="#ffd98a" emissiveIntensity={1.4} /></mesh>
      <pointLight position={[0, 2.45, 1]} color="#ffe8a8" intensity={2.4} distance={5} />
    </group>
  );
}

function House({ projects, night, entranceOpen, workroomOpen, galleryOpen, onOpenProject }) {
  const projectMap = useMemo(() => new Map(projects.map((project) => [project.id, project])), [projects]);
  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}><planeGeometry args={[HOUSE.width, HOUSE.depth]} /><meshStandardMaterial color="#cbb894" roughness={0.78} /></mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 16.7]}><planeGeometry args={[9.2, 4.2]} /><meshStandardMaterial color="#a8a091" roughness={0.88} /></mesh>
      {[-3.2, -1.6, 0, 1.6, 3.2].map((x) => (
        <mesh key={x} receiveShadow position={[x, 0.035, 16.7]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.025, 4.1]} />
          <meshBasicMaterial color="#d6d0c4" />
        </mesh>
      ))}
      <Rug position={[0, 4]} size={[12, 7]} color="#b9a78d" />
      <Rug position={[15, -8]} size={[8, 7]} color="#8e9b90" />
      <Rug position={[-15, -8]} size={[8, 7]} color="#9e8d76" />

      <Wall position={[-20.7, 3.6, 0]} size={[0.28, 7.2, 30]} />
      <Wall position={[20.7, 3.6, 0]} size={[0.28, 7.2, 30]} />
      <Wall position={[0, 3.6, -14.86]} size={[41.7, 7.2, 0.28]} />
      <Wall position={[0, 6.45, 14.86]} size={[41.7, 1.5, 0.28]} />
      <Wall position={[-14.5, 3.6, 14.86]} size={[12.7, 7.2, 0.28]} />
      <Wall position={[14.5, 3.6, 14.86]} size={[12.7, 7.2, 0.28]} />

      <Wall position={[-12.9, 3.6, -5.9]} size={[0.28, 7.2, 8.9]} />
      <Wall position={[-12.9, 3.6, 8.8]} size={[0.28, 7.2, 12.2]} />
      <Wall position={[12.9, 3.6, -5.9]} size={[0.28, 7.2, 8.9]} />
      <Wall position={[12.9, 3.6, 8.8]} size={[0.28, 7.2, 12.2]} />

      <Door position={[0, 0, 14.75]} open={entranceOpen} accent="#75513a" />
      <Door position={[-12.75, 0, 0]} rotation={Math.PI / 2} open={workroomOpen} accent="#54705f" />
      <Door position={[12.75, 0, 0]} rotation={-Math.PI / 2} open={galleryOpen} accent="#5a6680" />

      <Window position={[-20.55, 4.2, 5]} rotation={Math.PI / 2} night={night} />
      <Window position={[20.55, 4.2, 5]} rotation={-Math.PI / 2} night={night} />
      <Window position={[-7, 4.2, -14.68]} night={night} />
      <Window position={[7, 4.2, -14.68]} night={night} />
      <Curtains position={[-20.55, 4.2, 5]} rotation={Math.PI / 2} />
      <Curtains position={[20.55, 4.2, 5]} rotation={-Math.PI / 2} />

      <ProfilePortrait />
      {PROJECT_LAYOUT.map((layout) => (
        <ProjectFrame key={layout.id} project={projectMap.get(layout.id)} layout={layout} onOpen={onOpenProject} />
      ))}

      <Fireplace position={[0, 0, -14.05]} />
      <Sofa position={[-8.2, 0, 4.2]} />
      <Sofa position={[8.2, 0, 4.2]} color="#788578" />
      <Armchair position={[-3.4, 0, 8]} rotation={-0.55} />
      <Armchair position={[3.4, 0, 8]} rotation={0.55} />
      <CoffeeTable position={[0, 0, 1.4]} />
      <Workstation position={[15, 0, -8]} rotation={Math.PI} />
      <Bookshelf position={[-16.5, 0, -8]} rotation={Math.PI / 2} />
      <Bookshelf position={[16.5, 0, 5]} rotation={-Math.PI / 2} />
      <Plant position={[-17.8, 0, 11]} scale={1.2} />
      <Plant position={[17.8, 0, 11]} scale={1.1} />
      <Plant position={[16.2, 0, -1]} scale={0.9} />

      {[-13, -6.5, 0, 6.5, 13].map((x) => (
        <mesh key={x} position={[x, 6.65, 0]}>
          <sphereGeometry args={[0.34, 16, 12]} />
          <meshStandardMaterial color="#fff1bd" emissive="#ffd98a" emissiveIntensity={night ? 2.2 : 0.7} roughness={0.28} />
        </mesh>
      ))}
    </group>
  );
}

function Tree({ position }) {
  return (
    <group position={[position[0], 0, position[1]]}>
      <mesh castShadow position={[0, 1.1, 0]}><cylinderGeometry args={[0.34, 0.48, 2.2, 12]} /><meshStandardMaterial color="#806044" roughness={0.88} /></mesh>
      <mesh castShadow position={[0, 3.15, 0]}><sphereGeometry args={[1.8, 16, 12]} /><meshStandardMaterial color="#55784b" roughness={0.82} /></mesh>
      <mesh castShadow position={[-1.1, 2.7, 0]}><sphereGeometry args={[1.15, 14, 10]} /><meshStandardMaterial color="#668b56" roughness={0.82} /></mesh>
      <mesh castShadow position={[1.1, 2.75, 0.2]}><sphereGeometry args={[1.2, 14, 10]} /><meshStandardMaterial color="#718f5e" roughness={0.82} /></mesh>
    </group>
  );
}

function CityBuilding({ building }) {
  const [x, , z] = building.position;
  return (
    <group position={building.position}>
      <mesh castShadow receiveShadow position={[0, building.size[1] / 2, 0]}><boxGeometry args={building.size} /><meshStandardMaterial color={building.color} roughness={0.72} /></mesh>
      <mesh castShadow position={[0, building.size[1] + 0.35, 0]}><boxGeometry args={[building.size[0] + 0.8, 0.7, building.size[2] + 0.8]} /><meshStandardMaterial color="#5e5a51" roughness={0.82} /></mesh>
      {[-3.5, 0, 3.5].map((wx) => (
        <mesh key={wx} position={[wx, 4.2, building.size[2] / 2 + 0.07]}><planeGeometry args={[1.8, 2.1]} /><meshStandardMaterial color="#88aeb8" emissive="#4e7380" emissiveIntensity={0.12} /></mesh>
      ))}
    </group>
  );
}

function Car({ carRef, visible }) {
  return (
    <group ref={carRef} position={PARKED_CAR.position} visible={visible}>
      <mesh castShadow position={[0, 1.05, 0]}>
        <boxGeometry args={[4.5, 1.25, 2.25]} />
        <meshStandardMaterial color="#c9a86a" metalness={0.48} roughness={0.24} />
      </mesh>
      <RoundedBox args={[2.5, 1.25, 2.05]} radius={0.35} smoothness={4} position={[-0.35, 2.1, 0]} castShadow>
        <meshStandardMaterial color="#718795" metalness={0.35} roughness={0.22} />
      </RoundedBox>
      {[-1.45, 1.45].map((x) => (
        [-0.95, 0.95].map((z) => (
          <mesh key={`${x}-${z}`} castShadow position={[x, 0.65, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.62, 0.62, 0.32, 20]} />
            <meshStandardMaterial color="#17191c" roughness={0.72} />
          </mesh>
        ))
      ))}
      {[-0.65, 0.65].map((z) => (
        <mesh key={z} position={[2.28, 1.15, z]}>
          <sphereGeometry args={[0.15, 12, 8]} />
          <meshStandardMaterial color="#fff5cb" emissive="#fff2a8" emissiveIntensity={2} />
        </mesh>
      ))}
    </group>
  );
}

function TownAnimal({ npc }) {
  const cat = npc.id.startsWith('cat');
  return (
    <group position={[npc.position[0], 0.8, npc.position[1]]}>
      <mesh castShadow position={[0, 0, 0]}><sphereGeometry args={[0.72, 16, 12]} /><meshStandardMaterial color={cat ? '#b98755' : '#8b765e'} roughness={0.78} /></mesh>
      <mesh castShadow position={[0.55, 0.55, 0]}><sphereGeometry args={[0.48, 16, 12]} /><meshStandardMaterial color={cat ? '#d7ae78' : '#a18a6d'} roughness={0.78} /></mesh>
      {[-0.38, 0.38].map((x) => (
        <mesh key={x} castShadow position={[x, -0.58, 0]}><cylinderGeometry args={[0.12, 0.16, 0.85, 10]} /><meshStandardMaterial color={cat ? '#b98755' : '#8b765e'} /></mesh>
      ))}
      {cat && [-0.32, 0.32].map((x) => (
        <mesh key={x} position={[0.55 + x, 0.82, 0]} rotation={[0, 0, x > 0 ? -0.2 : 0.2]}>
          <coneGeometry args={[0.16, 0.38, 8]} />
          <meshStandardMaterial color="#d7ae78" />
        </mesh>
      ))}
    </group>
  );
}

function Robot({ playerRef, movingRef, visible = true }) {
  const leftLeg = useRef();
  const rightLeg = useRef();
  const leftArm = useRef();
  const rightArm = useRef();
  useFrame((state) => {
    const phase = state.clock.elapsedTime * (movingRef.current ? 8 : 2);
    const stride = movingRef.current ? Math.sin(phase) * 0.55 : 0;
    if (leftLeg.current) leftLeg.current.rotation.x = stride;
    if (rightLeg.current) rightLeg.current.rotation.x = -stride;
    if (leftArm.current) leftArm.current.rotation.x = -stride * 0.7;
    if (rightArm.current) rightArm.current.rotation.x = stride * 0.7;
  });
  return (
    <group ref={playerRef} position={[0, 0, 20]} visible={visible}>
      <mesh castShadow position={[0, 2.05, 0]}><capsuleGeometry args={[0.68, 1.1, 8, 16]} /><meshStandardMaterial color="#b58dbc" metalness={0.18} roughness={0.36} /></mesh>
      <mesh castShadow position={[0, 1.08, 0]}><coneGeometry args={[0.72, 1.25, 16]} /><meshStandardMaterial color="#3d5068" metalness={0.12} roughness={0.44} /></mesh>
      <mesh castShadow position={[0, 3.36, 0]}><sphereGeometry args={[0.62, 20, 16]} /><meshStandardMaterial color="#d6dfe8" metalness={0.28} roughness={0.32} /></mesh>
      <mesh position={[0, 3.36, 0.52]}><boxGeometry args={[0.82, 0.28, 0.08]} /><meshStandardMaterial color="#17202c" metalness={0.5} roughness={0.2} /></mesh>
      {[-0.22, 0.22].map((x) => (
        <mesh key={x} position={[x, 3.36, 0.58]}><sphereGeometry args={[0.075, 12, 8]} /><meshStandardMaterial color="#64d6d1" emissive="#64d6d1" emissiveIntensity={1} /></mesh>
      ))}
      <mesh castShadow position={[0, 3.95, 0]}><cylinderGeometry args={[0.025, 0.025, 0.45, 8]} /><meshStandardMaterial color="#445268" /></mesh>
      <mesh position={[0, 4.18, 0]}><sphereGeometry args={[0.09, 10, 8]} /><meshStandardMaterial color="#ff6b70" emissive="#ff6b70" emissiveIntensity={1} /></mesh>
      <group ref={leftArm} position={[-0.82, 2.18, 0]}><mesh castShadow position={[0, -0.48, 0]}><capsuleGeometry args={[0.16, 0.88, 6, 12]} /><meshStandardMaterial color="#b58dbc" roughness={0.42} /></mesh></group>
      <group ref={rightArm} position={[0.82, 2.18, 0]}><mesh castShadow position={[0, -0.48, 0]}><capsuleGeometry args={[0.16, 0.88, 6, 12]} /><meshStandardMaterial color="#b58dbc" roughness={0.42} /></mesh></group>
      <group ref={leftLeg} position={[-0.36, 0.62, 0]}><mesh castShadow position={[0, -0.22, 0]}><capsuleGeometry args={[0.22, 0.82, 6, 12]} /><meshStandardMaterial color="#293653" roughness={0.46} /></mesh></group>
      <group ref={rightLeg} position={[0.36, 0.62, 0]}><mesh castShadow position={[0, -0.22, 0]}><capsuleGeometry args={[0.22, 0.82, 6, 12]} /><meshStandardMaterial color="#293653" roughness={0.46} /></mesh></group>
    </group>
  );
}

function City({ night }) {
  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]}>
        <planeGeometry args={[96, 96]} />
        <meshStandardMaterial color="#7f9968" roughness={0.92} />
      </mesh>
      {[-14, 14].map((z) => (
        <mesh key={`h-${z}`} receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, z]}>
          <planeGeometry args={[96, 10]} />
          <meshStandardMaterial color="#667079" roughness={0.9} />
        </mesh>
      ))}
      {[-14, 14].map((x) => (
        <mesh key={`v-${x}`} receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[x, -0.03, 0]}>
          <planeGeometry args={[10, 96]} />
          <meshStandardMaterial color="#667079" roughness={0.9} />
        </mesh>
      ))}
      {[-8, 8, -20, 20].map((z) => (
        <mesh key={`walk-z-${z}`} receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, z]}>
          <planeGeometry args={[42, 4]} />
          <meshStandardMaterial color="#b9b09e" roughness={0.88} />
        </mesh>
      ))}
      {[-14, 14].map((z) => (
        [-32, -16, 0, 16, 32].map((x) => (
          <mesh key={`mark-h-${z}-${x}`} receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[x, -0.01, z]}>
            <planeGeometry args={[5, 0.12]} />
            <meshStandardMaterial color="#e8dfc8" roughness={0.7} />
          </mesh>
        ))
      ))}
      {[-14, 14].map((x) => (
        [-32, -16, 0, 16, 32].map((z) => (
          <mesh key={`mark-v-${x}-${z}`} receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[x, -0.005, z]}>
            <planeGeometry args={[0.12, 5]} />
            <meshStandardMaterial color="#e8dfc8" roughness={0.7} />
          </mesh>
        ))
      ))}
      {CITY_BUILDINGS.map((building) => <CityBuilding key={building.id} building={building} />)}
      {TREE_POSITIONS.map(([x, z], i) => <Tree key={i} position={[x, z]} />)}
      {[-43, -29, -1, 29, 43].map((x) => (
        <group key={x} position={[x, 0, 14]}>
          <mesh castShadow position={[0, 2.2, 0]}><cylinderGeometry args={[0.12, 0.16, 4.4, 10]} /><meshStandardMaterial color="#383e43" metalness={0.45} /></mesh>
          <mesh position={[0, 4.45, 0]}><sphereGeometry args={[0.35, 12, 8]} /><meshStandardMaterial color="#fff1c2" emissive="#ffd98a" emissiveIntensity={night ? 2.4 : 0.8} /></mesh>
        </group>
      ))}
    </group>
  );
}

function World({
  projects,
  running,
  showroom = false,
  moveVector,
  resetKey,
  onNearChange,
  onOpenProject,
  onPlayerMove,
  timeMode = 'day',
  driveMode = false,
  onCarNearChange,
  onEntityNearChange,
}) {
  const { camera, scene } = useThree();
  const playerRef = useRef();
  const carRef = useRef();
  const keys = useRef(new Set());
  const yaw = useRef(Math.PI);
  const drag = useRef(null);
  const nearIdRef = useRef(null);
  const movingRef = useRef(false);
  const lastMoveReport = useRef(0);
  const [entranceOpen, setEntranceOpen] = useState(false);
  const [workroomOpen, setWorkroomOpen] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const night = timeMode === 'night';

  useEffect(() => {
    const down = (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight'].includes(event.code)) {
        keys.current.add(event.code);
        if (!event.code.startsWith('Shift')) event.preventDefault();
      }
      if (['KeyE', 'Enter', 'Space'].includes(event.code) && running && !event.repeat) {
        event.preventDefault();
        if (nearIdRef.current?.startsWith('project:')) onOpenProject(nearIdRef.current.slice(8));
        if (nearIdRef.current === 'house') setEntranceOpen((open) => !open);
        if (nearIdRef.current === 'exit') setEntranceOpen((open) => !open);
        if (nearIdRef.current === 'workroom') setWorkroomOpen((open) => !open);
        if (nearIdRef.current === 'gallery') setGalleryOpen((open) => !open);
      }
    };
    const up = (event) => keys.current.delete(event.code);
    const blur = () => keys.current.clear();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, [running, onOpenProject]);

  useEffect(() => {
    if (playerRef.current) playerRef.current.position.set(0, 0, 20);
    if (carRef.current) carRef.current.position.set(PARKED_CAR.position[0], PARKED_CAR.position[1], PARKED_CAR.position[2]);
  }, [resetKey]);

  useEffect(() => {
    const onPointerDown = (event) => {
      if (event.pointerType === 'touch' && event.target.closest?.('.dw-touchpad')) return;
      drag.current = { x: event.clientX, y: event.clientY };
    };
    const onPointerMove = (event) => {
      if (!drag.current) return;
      yaw.current -= (event.clientX - drag.current.x) * 0.004;
      drag.current = { x: event.clientX, y: event.clientY };
    };
    const onPointerUp = () => { drag.current = null; };
    const canvas = document.querySelector('.dw3d-canvas');
    canvas?.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      canvas?.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  useFrame((state, dt) => {
    if (!playerRef.current) return;
    const skyColor = night ? new THREE.Color('#17233f') : new THREE.Color('#bfe0ed');
    if (!scene.background) scene.background = new THREE.Color();
    scene.background.lerp(skyColor, 1 - Math.pow(0.0008, dt));

    let ix = 0;
    let iz = 0;
    if (keys.current.has('ArrowRight') || keys.current.has('KeyD')) ix += 1;
    if (keys.current.has('ArrowLeft') || keys.current.has('KeyA')) ix -= 1;
    if (keys.current.has('ArrowDown') || keys.current.has('KeyS')) iz += 1;
    if (keys.current.has('ArrowUp') || keys.current.has('KeyW')) iz -= 1;
    if (ix === 0 && iz === 0 && moveVector) {
      ix = moveVector.x || 0;
      iz = moveVector.y || 0;
    }
    const length = Math.hypot(ix, iz);
    if (length > 0) { ix /= length; iz /= length; }

    const position = (driveMode && carRef.current ? carRef.current.position : playerRef.current.position);
    const inHouse = Math.abs(position.x) < HOUSE.width / 2 - 0.8 && Math.abs(position.z) < HOUSE.depth / 2 - 0.8;

    if (running && length > 0) {
      const sprint = keys.current.has('ShiftLeft') || keys.current.has('ShiftRight');
      const speed = sprint ? 7.2 : 4.8;
      let nextX = position.x + ix * speed * dt;
      let nextZ = position.z + iz * speed * dt;

      if (inHouse) {
        if (!isHousePositionBlocked(nextX, position.z, 0.72, entranceOpen, workroomOpen, galleryOpen)) position.x = nextX;
        if (!isHousePositionBlocked(position.x, nextZ, 0.72, entranceOpen, workroomOpen, galleryOpen)) position.z = nextZ;
      } else {
        const doorwayAllowed = entranceOpen && Math.abs(nextX) < 2.4;
        const closedFrontDoor = !entranceOpen && position.z >= HOUSE.depth / 2 - 1.1 && nextZ < HOUSE.depth / 2 && Math.abs(position.x) < 2.4;
        if (!driveMode && isWorldWalkable(nextX, position.z, 0.72) && !isCityPositionBlocked(nextX, position.z) && !closedFrontDoor) position.x = nextX;
        if (!driveMode && isWorldWalkable(position.x, nextZ, 0.72) && !isCityPositionBlocked(position.x, nextZ) && (!closedFrontDoor || doorwayAllowed)) position.z = nextZ;
        if (driveMode && isWorldWalkable(nextX, position.z, 1.35)) position.x = nextX;
        if (driveMode && isWorldWalkable(position.x, nextZ, 1.35)) position.z = nextZ;
      }

      if (Math.abs(position.x) < HOUSE.width / 2 - 0.8 && Math.abs(position.z) < HOUSE.depth / 2 - 0.8) {
        // Player crossed into the house interior; wall/furniture checks continue below.
      }

      const targetAngle = Math.atan2(ix, iz);
      const activeObject = driveMode && carRef.current ? carRef.current : playerRef.current;
      const delta = Math.atan2(Math.sin(targetAngle - activeObject.rotation.y), Math.cos(targetAngle - activeObject.rotation.y));
      activeObject.rotation.y += delta * Math.min(1, dt * 10);
      movingRef.current = true;
    } else {
      movingRef.current = false;
    }

    let nearest = null;
    let nearestDistance = 5.2;
    PROJECT_LAYOUT.forEach((layout) => {
      if (!inHouse) return;
      const distance = Math.hypot(position.x - layout.position[0], position.z - layout.position[2]);
      if (distance < nearestDistance) { nearestDistance = distance; nearest = `project:${layout.id}`; }
    });

    if (inHouse && Math.abs(position.z - 11) < 4.2 && position.x < 2 && position.x > -2) nearest = entranceOpen ? 'exit' : 'exit';
    if (inHouse && Math.abs(position.x + 12.9) < 4.2 && Math.abs(position.z) < 4.2) nearest = 'workroom';
    if (inHouse && Math.abs(position.x - 12.9) < 4.2 && Math.abs(position.z) < 4.2) nearest = 'gallery';
    if (!inHouse && Math.hypot(position.x, position.z - 15.5) < 4.5) nearest = 'house';

    let nearestEntity = null;
    if (!driveMode && !inHouse) {
      for (const npc of NPCS) {
        const distance = Math.hypot(position.x - npc.position[0], position.z - npc.position[1]);
        if (distance < 2.5) {
          nearestEntity = {
            id: npc.id,
            label: npc.label,
            action: npc.action,
          };
          break;
        }
      }
    }
    onEntityNearChange?.(nearestEntity);

    const carDistance = carRef.current
      ? Math.hypot(position.x - carRef.current.position.x, position.z - carRef.current.position.z)
      : 0;
    onCarNearChange?.(!driveMode && carDistance < 3.8);

    if (nearest !== nearIdRef.current) {
      nearIdRef.current = nearest;
      onNearChange(nearest?.startsWith('project:') ? nearest.slice(8) : nearest);
    }

    if (state.clock.elapsedTime - lastMoveReport.current > 0.12) {
      lastMoveReport.current = state.clock.elapsedTime;
      onPlayerMove({ x: position.x, z: position.z });
    }

    const offset = new THREE.Vector3(Math.sin(yaw.current) * 10, 7.2, Math.cos(yaw.current) * 10);
    const desired = position.clone().add(offset);
    if (inHouse) {
      desired.x = THREE.MathUtils.clamp(desired.x, -19.8, 19.8);
      desired.z = THREE.MathUtils.clamp(desired.z, -13.8, 13.8);
    }
    camera.position.lerp(desired, 1 - Math.pow(0.0008, dt));
    camera.lookAt(position.x, 2.4, position.z);
  });

  return (
    <>
      <Sky distance={450000} sunPosition={night ? [-100, -8, -100] : [100, 45, 70]} turbidity={night ? 12 : 5} rayleigh={night ? 0.4 : 1.6} />
      <ambientLight intensity={night ? 0.42 : 0.72} color={night ? '#a4b9df' : '#fff6df'} />
      <hemisphereLight intensity={night ? 0.38 : 0.78} color={night ? '#9fb8dd' : '#f1f7ff'} groundColor="#5f513f" />
      <directionalLight castShadow position={[12, 16, 10]} intensity={night ? 0.65 : 2.2} color={night ? '#a9c7ff' : '#fff1d2'} shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
      <City night={night} />
      <House projects={projects} night={night} entranceOpen={entranceOpen} workroomOpen={workroomOpen} galleryOpen={galleryOpen} onOpenProject={onOpenProject} />
      {!showroom && NPCS.map((npc) => <TownAnimal key={npc.id} npc={npc} />)}
      {!showroom && <Car carRef={carRef} visible />}
      {!showroom && <Robot playerRef={playerRef} movingRef={movingRef} visible={!driveMode} />}
      {showroom && (
        <OrbitControls
          makeDefault
          enablePan={false}
          enableDamping
          dampingFactor={0.06}
          minDistance={18}
          maxDistance={42}
          minPolarAngle={Math.PI * 0.28}
          maxPolarAngle={Math.PI * 0.48}
          target={[0, 2.8, 0]}
        />
      )}
      <ContactShadows position={[0, 0.01, 0]} opacity={0.42} scale={96} blur={2.8} far={16} />
    </>
  );
}

export default function World3D(props) {
  const [ready, setReady] = useState(false);
  return (
    <div className="dw3d-canvas">
      {!ready && <div className="dw3d-loading" aria-label="Loading 3D city and developer house"><span /> Loading city and developer house</div>}
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 7.2, 30], fov: 48, near: 0.1, far: 180 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = props.timeMode === 'night' ? 0.82 : 1.04;
          gl.domElement.style.touchAction = 'none';
          setReady(true);
          props.onReady?.();
        }}
      >
        <Suspense fallback={null}>
          <World {...props} />
        </Suspense>
      </Canvas>
    </div>
  );
}
