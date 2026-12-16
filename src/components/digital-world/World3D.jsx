import { Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox, Sky, useTexture } from '@react-three/drei';
import { isDeveloperUniverseWalkable } from './worldNavigation.js';

const WORLD_LIMIT = 64;

const STATIONS = [
  { id: 'goomel', position: [-23, 0, -5], rotation: Math.PI / 2, accent: '#5ec0aa' },
  { id: 'pink-fashion', position: [-15, 0, -22], rotation: 0.18, accent: '#e2a8af' },
  { id: 'nardis-shop', position: [15, 0, -22], rotation: -0.18, accent: '#c9ad79' },
  { id: 'summer-tutor', position: [23, 0, -5], rotation: -Math.PI / 2, accent: '#82a9d2' },
  { id: 'personal-portfolio', position: [0, 0, 20], rotation: Math.PI, accent: '#d2b66f' },
];

const TREES = [
  [-36, -30], [-36, 10], [-31, 29], [-20, 36],
  [36, -30], [36, 10], [31, 29], [20, 36],
  [-52, -32], [-52, 18], [-48, 44], [-20, 50],
  [52, -32], [52, 18], [48, 44], [20, 50],
];

const COLORFUL_HOUSES = [
  { position: [-52, 0, -46], size: [10, 7, 9], color: '#b86f62', roof: '#4f3d36' },
  { position: [-38, 0, -50], size: [12, 8, 10], color: '#d2b66f', roof: '#6a5038' },
  { position: [-20, 0, -54], size: [10, 6, 9], color: '#78999a', roof: '#3c5152' },
  { position: [20, 0, -54], size: [11, 7, 9], color: '#bd8a79', roof: '#57443d' },
  { position: [38, 0, -50], size: [12, 8, 10], color: '#7c9b7b', roof: '#405744' },
  { position: [52, 0, -46], size: [10, 7, 9], color: '#a78ba9', roof: '#51464f' },
  { position: [-58, 0, 32], size: [10, 7, 9], color: '#88a5b6', roof: '#445864' },
  { position: [58, 0, 32], size: [10, 7, 9], color: '#c29a73', roof: '#604936' },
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

function isUniverseBlocked(x, z, radius = 0.72) {
  if (Math.abs(x) > WORLD_LIMIT - radius || Math.abs(z) > WORLD_LIMIT - radius) return true;

  // Solid pavilion body. The front opening remains open.
  if (circleRectOverlap(x, z, 0, -34, 15, 7, radius) &&
      !(Math.abs(x) < 3.2 && z > -27)) return true;

  for (const station of STATIONS) {
    if (circleRectOverlap(x, z, station.position[0], station.position[2], 3.1, 2.2, radius)) return true;
  }
  for (const [tx, tz] of TREES) {
    if (Math.hypot(x - tx, z - tz) < 2.2 + radius) return true;
  }
  return false;
}

function Trim({ position, size, color = '#d0b47d' }) {
  return (
    <mesh castShadow position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} metalness={0.28} roughness={0.32} />
    </mesh>
  );
}

function Tree({ position, scale = 1 }) {
  return (
    <group position={[position[0], 0, position[1]]} scale={scale}>
      <mesh castShadow position={[0, 1.25, 0]}>
        <cylinderGeometry args={[0.28, 0.42, 2.5, 10]} />
        <meshStandardMaterial color="#71543a" roughness={0.88} />
      </mesh>
      <mesh castShadow position={[0, 3.2, 0]}>
        <icosahedronGeometry args={[1.75, 2]} />
        <meshStandardMaterial color="#587c61" roughness={0.82} />
      </mesh>
      <mesh castShadow position={[-1.05, 2.75, 0.15]}>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial color="#6c906e" roughness={0.85} />
      </mesh>
      <mesh castShadow position={[1.05, 2.7, -0.05]}>
        <icosahedronGeometry args={[1.1, 1]} />
        <meshStandardMaterial color="#4f7358" roughness={0.85} />
      </mesh>
    </group>
  );
}

function Lantern({ position, color = '#b9f4df' }) {
  return (
    <group position={position}>
      <mesh castShadow position={[0, 1.8, 0]}>
        <cylinderGeometry args={[0.08, 0.11, 3.6, 10]} />
        <meshStandardMaterial color="#242b2c" metalness={0.72} roughness={0.28} />
      </mesh>
      <mesh position={[0, 3.72, 0]}>
        <sphereGeometry args={[0.34, 16, 10]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.4} />
      </mesh>
      <pointLight position={[0, 3.72, 0]} color={color} intensity={2.2} distance={7} />
    </group>
  );
}

function ColorfulHouse({ house }) {
  const [width, height, depth] = house.size;
  const [x, y, z] = house.position;
  return (
    <group position={[x, y, z]}>
      <mesh castShadow receiveShadow position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={house.color} roughness={0.72} />
      </mesh>
      <mesh castShadow position={[0, height + 1.25, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[Math.max(width, depth) * 0.72, 2.5, 4]} />
        <meshStandardMaterial color={house.roof} roughness={0.78} />
      </mesh>
      {[-width * 0.28, 0, width * 0.28].map((wx) => (
        <mesh key={wx} position={[wx, height * 0.48, depth / 2 + 0.04]}>
          <planeGeometry args={[1.45, 1.8]} />
          <meshStandardMaterial color="#b6d2d4" emissive="#77a6a8" emissiveIntensity={0.18} />
        </mesh>
      ))}
      <mesh castShadow position={[0, 1.5, depth / 2 + 0.05]}>
        <boxGeometry args={[1.8, 3, 0.18]} />
        <meshStandardMaterial color="#5a4435" roughness={0.58} />
      </mesh>
      <mesh position={[0.58, 1.5, depth / 2 + 0.15]}>
        <sphereGeometry args={[0.08, 12, 8]} />
        <meshStandardMaterial color="#d8b66a" metalness={0.6} roughness={0.22} />
      </mesh>
    </group>
  );
}

function Pond() {
  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[-46, -0.02, 42]}>
        <circleGeometry args={[9, 48]} />
        <meshStandardMaterial color="#5a9da1" transparent opacity={0.84} roughness={0.18} metalness={0.12} />
      </mesh>
      {[-1.8, -0.6, 0.6, 1.8].map((offset) => (
        <mesh key={offset} rotation={[-Math.PI / 2, 0, offset * 0.12]} position={[-46 + offset, 0.04, 42 + offset * 0.25]}>
          <torusGeometry args={[1.15, 0.04, 8, 24, Math.PI]} />
          <meshStandardMaterial color="#d6ece7" emissive="#a9d4cf" emissiveIntensity={0.35} />
        </mesh>
      ))}
      <mesh receiveShadow position={[-46, 0.08, 42 - 9.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.8, 2.4]} />
        <meshStandardMaterial color="#a99a78" roughness={0.82} />
      </mesh>
    </group>
  );
}

function Horse({ position = [44, 0, -18] }) {
  return (
    <group position={position} rotation={[0, -0.55, 0]}>
      <mesh castShadow position={[0, 1.55, 0]}>
        <capsuleGeometry args={[0.68, 2.2, 8, 16]} />
        <meshStandardMaterial color="#a8784c" roughness={0.76} />
      </mesh>
      <mesh castShadow position={[1.45, 2.45, 0]} rotation={[0, 0, -0.18]}>
        <capsuleGeometry args={[0.48, 1.15, 8, 16]} />
        <meshStandardMaterial color="#926642" roughness={0.76} />
      </mesh>
      <mesh castShadow position={[1.85, 3.08, 0]}>
        <boxGeometry args={[0.9, 0.72, 0.66]} />
        <meshStandardMaterial color="#a8784c" roughness={0.76} />
      </mesh>
      {[-0.72, 0.72].map((x) => (
        [-0.46, 0.46].map((z) => (
          <mesh key={`${x}-${z}`} castShadow position={[x, 0.62, z]}>
            <capsuleGeometry args={[0.12, 1.15, 6, 10]} />
            <meshStandardMaterial color="#7f5838" roughness={0.82} />
          </mesh>
        ))
      ))}
      {[-0.18, 0.18].map((z) => (
        <mesh key={z} castShadow position={[1.88, 3.5, z]} rotation={[0, 0, z > 0 ? 0.18 : -0.18]}>
          <coneGeometry args={[0.12, 0.45, 8]} />
          <meshStandardMaterial color="#4b382a" roughness={0.82} />
        </mesh>
      ))}
    </group>
  );
}

function UniverseCar({ carRef, visible = true }) {
  return (
    <group ref={carRef} position={[0, 0, 34]} visible={visible}>
      <mesh castShadow position={[0, 1.05, 0]}>
        <boxGeometry args={[4.7, 1.15, 2.35]} />
        <meshStandardMaterial color="#9eaaA8" metalness={0.52} roughness={0.24} />
      </mesh>
      <RoundedBox args={[2.7, 1.28, 2.12]} radius={0.34} smoothness={4} position={[-0.35, 2.12, 0]} castShadow>
        <meshStandardMaterial color="#31484f" metalness={0.38} roughness={0.22} />
      </RoundedBox>
      {[-1.48, 1.48].map((x) => (
        [-0.96, 0.96].map((z) => (
          <mesh key={`${x}-${z}`} castShadow position={[x, 0.58, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.58, 0.58, 0.28, 20]} />
            <meshStandardMaterial color="#15191a" roughness={0.72} />
          </mesh>
        ))
      ))}
      {[-0.64, 0.64].map((z) => (
        <mesh key={z} position={[2.38, 1.1, z]}>
          <sphereGeometry args={[0.16, 12, 8]} />
          <meshStandardMaterial color="#f2f5d2" emissive="#dfffb4" emissiveIntensity={2.2} />
        </mesh>
      ))}
    </group>
  );
}

function CitySilhouette() {
  const buildings = [
    [-42, 7, 14, 0.75], [-34, 10, 8, 1.2], [-24, 6, 12, 0.8],
    [24, 8, 11, 1.1], [34, 12, 7, 1.35], [42, 7, 15, 0.9],
  ];
  return (
    <group position={[0, 0, -46]}>
      {buildings.map(([x, height, width, depth], index) => (
        <group key={index} position={[x, 0, 0]}>
          <mesh castShadow receiveShadow position={[0, height / 2, 0]}>
            <boxGeometry args={[width, height, depth * 2]} />
            <meshStandardMaterial color={index % 2 ? '#263337' : '#30383a'} roughness={0.72} metalness={0.08} />
          </mesh>
          {[-height * 0.18, height * 0.12, height * 0.42].map((y, row) => (
            <mesh key={row} position={[0, height / 2 + y, depth + 0.03]}>
              <planeGeometry args={[width * 0.65, 0.28]} />
              <meshStandardMaterial color="#a8c3bd" emissive="#8db7ac" emissiveIntensity={0.42} />
            </mesh>
          ))}
          {height > 9 && (
            <mesh position={[0, height + 1.1, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 2.2, 8]} />
              <meshStandardMaterial color="#aeb5b1" metalness={0.6} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

function Pavilion() {
  const portrait = useTexture('/melat-classic-github-avatar.jpg?v=20261214');
  return (
    <group>
      <mesh receiveShadow position={[0, 0.12, -34]}>
        <boxGeometry args={[30, 0.24, 16]} />
        <meshStandardMaterial color="#cbc5b6" roughness={0.82} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 5.8, -40.5]}>
        <boxGeometry args={[34, 0.55, 11]} />
        <meshStandardMaterial color="#252b2c" roughness={0.48} metalness={0.22} />
      </mesh>
      <Trim position={[0, 6.15, -40.5]} size={[35, 0.12, 0.18]} />

      {[-14, -7, 0, 7, 14].map((x) => (
        <mesh key={x} castShadow position={[x, 3, -40.5]}>
          <boxGeometry args={[0.32, 6, 0.32]} />
          <meshStandardMaterial color="#c6b48c" metalness={0.32} roughness={0.35} />
        </mesh>
      ))}

      {[-13, 13].map((x) => (
        <group key={x} position={[x, 0, -40]}>
          <RoundedBox args={[3.8, 3.8, 0.25]} radius={0.12} smoothness={4} position={[0, 2.4, 0.3]} castShadow>
            <meshStandardMaterial color="#394548" roughness={0.42} metalness={0.16} />
          </RoundedBox>
          <mesh position={[0, 2.4, 0.46]}>
            <circleGeometry args={[1.35, 32]} />
            <meshStandardMaterial color="#99aaa6" emissive="#78aa9e" emissiveIntensity={0.18} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 2.8, -40.05]}>
        <planeGeometry args={[5.8, 5.6]} />
        <meshStandardMaterial color="#d9d2c2" roughness={0.6} />
      </mesh>

      <group position={[0, 0, -40.05]}>
        <mesh position={[0, 3.2, 0.15]}>
          <circleGeometry args={[2.05, 48]} />
          <meshStandardMaterial map={portrait} roughness={0.35} />
        </mesh>
        <mesh position={[0, 3.2, 0.18]}>
          <ringGeometry args={[2.05, 2.42, 48]} />
          <meshStandardMaterial color="#c6a867" metalness={0.52} roughness={0.28} />
        </mesh>
      </group>
    </group>
  );
}

function ProjectExhibit({ project, station, onOpen }) {
  const screenshot = project?.image?.src || project?.raw?.screenshots?.[0]?.src;
  const texture = useTexture(screenshot || '/images/projects/portfolio-preview.png');

  return (
    <group position={station.position} rotation={[0, station.rotation, 0]}>
      <mesh receiveShadow castShadow position={[0, 0.18, 0]}>
        <cylinderGeometry args={[3.7, 4.1, 0.36, 32]} />
        <meshStandardMaterial color="#b69a65" roughness={0.52} metalness={0.12} />
      </mesh>
      <mesh castShadow position={[0, 0.55, 0]}>
        <cylinderGeometry args={[3.25, 3.25, 0.38, 32]} />
        <meshStandardMaterial color="#202829" roughness={0.4} metalness={0.18} />
      </mesh>

      <mesh castShadow position={[0, 3.75, -0.8]} rotation={[0, 0, 0]} onClick={() => onOpen(project.id)}>
        <planeGeometry args={[5.8, 3.45]} />
        <meshStandardMaterial map={texture} roughness={0.26} metalness={0.12} />
      </mesh>
      <RoundedBox args={[6.15, 3.8, 0.18]} radius={0.16} smoothness={5} position={[0, 3.75, -0.93]} castShadow onClick={() => onOpen(project.id)}>
        <meshStandardMaterial color="#171e20" roughness={0.28} metalness={0.5} />
      </RoundedBox>
      <mesh castShadow position={[0, 1.85, -0.1]}>
        <boxGeometry args={[0.34, 2.2, 0.34]} />
        <meshStandardMaterial color="#9e8b64" metalness={0.38} roughness={0.34} />
      </mesh>
      <mesh position={[0, 5.7, -0.15]}>
        <boxGeometry args={[5.4, 0.06, 0.06]} />
        <meshStandardMaterial color={station.accent} emissive={station.accent} emissiveIntensity={1.4} />
      </mesh>
      <pointLight position={[0, 5.2, 1]} color={station.accent} intensity={1.8} distance={7} />
    </group>
  );
}

function Robot({ playerRef, movingRef, runRef, visible = true }) {
  const head = useRef();
  const leftArm = useRef();
  const rightArm = useRef();
  const leftLeg = useRef();
  const rightLeg = useRef();

  useFrame((state) => {
    const speed = runRef.current ? 11 : 7.5;
    const phase = state.clock.elapsedTime * (movingRef.current ? speed : 2);
    const stride = movingRef.current ? Math.sin(phase) * (runRef.current ? 0.72 : 0.48) : 0;
    if (leftLeg.current) leftLeg.current.rotation.x = stride;
    if (rightLeg.current) rightLeg.current.rotation.x = -stride;
    if (leftArm.current) leftArm.current.rotation.x = -stride * 0.68;
    if (rightArm.current) rightArm.current.rotation.x = stride * 0.68;
    if (head.current) head.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.08;
  });

  return (
    <group ref={playerRef} position={[0, 0, 28]} visible={visible}>
      <mesh castShadow position={[0, 1.85, 0]}>
        <capsuleGeometry args={[0.65, 1.15, 8, 16]} />
        <meshStandardMaterial color="#8aa0a3" metalness={0.32} roughness={0.32} />
      </mesh>
      <mesh castShadow position={[0, 0.92, 0]}>
        <cylinderGeometry args={[0.58, 0.72, 1.18, 16]} />
        <meshStandardMaterial color="#26343a" metalness={0.38} roughness={0.38} />
      </mesh>
      <group ref={head}>
        <mesh castShadow position={[0, 3.22, 0]}>
          <sphereGeometry args={[0.72, 24, 18]} />
          <meshStandardMaterial color="#cbd5d3" metalness={0.34} roughness={0.28} />
        </mesh>
        <mesh position={[0, 3.22, 0.62]}>
          <boxGeometry args={[0.95, 0.32, 0.08]} />
          <meshStandardMaterial color="#172226" metalness={0.56} roughness={0.18} />
        </mesh>
        {[-0.24, 0.24].map((x) => (
          <mesh key={x} position={[x, 3.22, 0.68]}>
            <sphereGeometry args={[0.085, 12, 8]} />
            <meshStandardMaterial color="#79dcc2" emissive="#79dcc2" emissiveIntensity={2.4} />
          </mesh>
        ))}
      </group>
      <group ref={leftArm} position={[-0.82, 2.12, 0]}>
        <mesh castShadow position={[0, -0.52, 0]}>
          <capsuleGeometry args={[0.16, 0.9, 6, 12]} />
          <meshStandardMaterial color="#87999b" metalness={0.28} roughness={0.38} />
        </mesh>
      </group>
      <group ref={rightArm} position={[0.82, 2.12, 0]}>
        <mesh castShadow position={[0, -0.52, 0]}>
          <capsuleGeometry args={[0.16, 0.9, 6, 12]} />
          <meshStandardMaterial color="#87999b" metalness={0.28} roughness={0.38} />
        </mesh>
      </group>
      <group ref={leftLeg} position={[-0.36, 0.54, 0]}>
        <mesh castShadow position={[0, -0.25, 0]}>
          <capsuleGeometry args={[0.22, 0.78, 6, 12]} />
          <meshStandardMaterial color="#34454a" metalness={0.18} roughness={0.48} />
        </mesh>
      </group>
      <group ref={rightLeg} position={[0.36, 0.54, 0]}>
        <mesh castShadow position={[0, -0.25, 0]}>
          <capsuleGeometry args={[0.22, 0.78, 6, 12]} />
          <meshStandardMaterial color="#34454a" metalness={0.18} roughness={0.48} />
        </mesh>
      </group>
    </group>
  );
}

function UniverseGround({ night }) {
  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]}>
        <planeGeometry args={[128, 128]} />
        <meshStandardMaterial color={night ? '#192125' : '#8b9884'} roughness={0.92} />
      </mesh>

      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.055, 10]}>
        <planeGeometry args={[96, 8]} />
        <meshStandardMaterial color="#3f494a" roughness={0.82} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.048, 10]}>
        <planeGeometry args={[96, 0.14]} />
        <meshStandardMaterial color="#d9d1b2" emissive="#d9d1b2" emissiveIntensity={0.12} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 6]}>
        <planeGeometry args={[96, 0.12]} />
        <meshStandardMaterial color="#f2dc9d" roughness={0.5} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 14]}>
        <planeGeometry args={[96, 0.12]} />
        <meshStandardMaterial color="#f2dc9d" roughness={0.5} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.052, 0]}>
        <planeGeometry args={[8, 96]} />
        <meshStandardMaterial color="#3f494a" roughness={0.82} />
      </mesh>
      {[-38, -22, -6, 26, 42].map((z) => (
        <mesh key={`road-mark-${z}`} receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.035, z]}>
          <planeGeometry args={[0.14, 8]} />
          <meshStandardMaterial color="#f2dc9d" emissive="#f2dc9d" emissiveIntensity={0.08} roughness={0.5} />
        </mesh>
      ))}

      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 2]}>
        <ringGeometry args={[12, 19, 64]} />
        <meshStandardMaterial color="#c6bea9" roughness={0.86} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 2]}>
        <ringGeometry args={[18.25, 18.48, 64]} />
        <meshStandardMaterial color="#8b8066" roughness={0.72} />
      </mesh>

      {[-38, -19, 19, 38].map((x) => (
        <mesh key={`path-x-${x}`} receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[x, 0, 10]}>
          <planeGeometry args={[4.5, 58]} />
          <meshStandardMaterial color="#777b73" roughness={0.88} />
        </mesh>
      ))}

      {STATIONS.map((station) => (
        <mesh key={station.id} receiveShadow rotation={[-Math.PI / 2, 0, station.rotation]} position={[station.position[0], 0.02, station.position[2]]}>
          <planeGeometry args={[9, 7]} />
          <meshStandardMaterial color="#b2aa98" roughness={0.84} />
        </mesh>
      ))}

      {TREES.map(([x, z], index) => (
        <Tree key={index} position={[x, z]} scale={index % 2 ? 1.08 : 0.92} />
      ))}

      {[-42, -25, 25, 42].map((x) => (
        <Lantern key={x} position={[x, 0, 24]} />
      ))}
      {[-29, 29].map((x) => (
        <Lantern key={x} position={[x, 0, 8]} />
      ))}

      {COLORFUL_HOUSES.map((house, index) => (
        <ColorfulHouse key={index} house={house} />
      ))}
      <Pond />
      <Horse position={[44, 0, -18]} />

      <CitySilhouette />
      <Pavilion />
    </group>
  );
}

function Universe({
  projects,
  running,
  moveVector,
  resetKey,
  onNearChange,
  onOpenProject,
  onPlayerMove,
  driveMode = false,
  onCarNearChange,
  onCarMove,
  timeMode = 'day',
}) {
  const { camera, scene } = useThree();
  const playerRef = useRef();
  const carRef = useRef();
  const keys = useRef(new Set());
  const yaw = useRef(Math.PI);
  const pitch = useRef(0.22);
  const drag = useRef(null);
  const movingRef = useRef(false);
  const runRef = useRef(false);
  const nearRef = useRef(null);
  const lastReport = useRef(0);
  const night = timeMode === 'night';

  useEffect(() => {
    const down = (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight'].includes(event.code)) {
        keys.current.add(event.code);
        if (!event.code.startsWith('Shift')) event.preventDefault();
      }
      if (['KeyE', 'Enter'].includes(event.code) && running && nearRef.current && !event.repeat) {
        event.preventDefault();
        onOpenProject?.(nearRef.current);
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
    if (playerRef.current) playerRef.current.position.set(0, 0, 28);
    if (carRef.current) {
      carRef.current.position.set(0, 0, 34);
      carRef.current.rotation.set(0, 0, 0);
    }
  }, [resetKey]);

  useEffect(() => {
    if (!driveMode && carRef.current && playerRef.current) {
      const wasDriving = carRef.current.userData.wasDriving;
      if (wasDriving) {
        playerRef.current.position.set(
          carRef.current.position.x + 2.2,
          0,
          carRef.current.position.z + 2.2
        );
      }
      carRef.current.userData.wasDriving = false;
    } else if (driveMode && carRef.current) {
      carRef.current.userData.wasDriving = true;
    }
  }, [driveMode]);

  useEffect(() => {
    const down = (event) => {
      if (event.pointerType === 'touch' && event.target.closest?.('.dw-touchpad')) return;
      drag.current = { x: event.clientX, y: event.clientY };
    };
    const move = (event) => {
      if (!drag.current) return;
      yaw.current -= (event.clientX - drag.current.x) * 0.004;
      pitch.current = THREE.MathUtils.clamp(pitch.current + (event.clientY - drag.current.y) * 0.002, -0.12, 0.48);
      drag.current = { x: event.clientX, y: event.clientY };
    };
    const up = () => { drag.current = null; };
    const canvas = document.querySelector('.dw3d-canvas');
    canvas?.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      canvas?.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, []);

  useFrame((state, dt) => {
    if (!playerRef.current) return;
    const background = night ? new THREE.Color('#10191d') : new THREE.Color('#bdcfd1');
    if (!scene.background) scene.background = new THREE.Color();
    scene.background.lerp(background, 1 - Math.pow(0.0008, dt));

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
    if (length > 1) { ix /= length; iz /= length; }

    const position = driveMode && carRef.current ? carRef.current.position : playerRef.current.position;
    if (running && length > 0.05) {
      if (driveMode && carRef.current) {
        const steer = ix;
        const throttle = -iz;
        carRef.current.rotation.y -= steer * 1.55 * dt * Math.max(0.35, Math.min(1, throttle === 0 ? 0.35 : 1));
        const heading = carRef.current.rotation.y;
        const speed = throttle * 10;
        const nextX = position.x + Math.cos(heading) * speed * dt;
        const nextZ = position.z - Math.sin(heading) * speed * dt;
        if (isDeveloperUniverseWalkable(nextX, position.z, 1.35)) position.x = nextX;
        if (isDeveloperUniverseWalkable(position.x, nextZ, 1.35)) position.z = nextZ;
        movingRef.current = Math.abs(throttle) > 0.05;
        runRef.current = true;
        onCarMove?.({ x: position.x, z: position.z, heading });
      } else {
        runRef.current = keys.current.has('ShiftLeft') || keys.current.has('ShiftRight');
        const speed = runRef.current ? 7.4 : 4.6;
        const nextX = position.x + ix * speed * dt;
        const nextZ = position.z + iz * speed * dt;

        if (isDeveloperUniverseWalkable(nextX, position.z, 0.72)) position.x = nextX;
        if (isDeveloperUniverseWalkable(position.x, nextZ, 0.72)) position.z = nextZ;

        const targetAngle = Math.atan2(ix, iz);
        const delta = Math.atan2(
          Math.sin(targetAngle - playerRef.current.rotation.y),
          Math.cos(targetAngle - playerRef.current.rotation.y)
        );
        playerRef.current.rotation.y += delta * Math.min(1, dt * 10);
        movingRef.current = true;
      }
    } else {
      movingRef.current = false;
      runRef.current = false;
    }

    if (!driveMode && carRef.current) {
      const carDistance = Math.hypot(
        playerRef.current.position.x - carRef.current.position.x,
        playerRef.current.position.z - carRef.current.position.z
      );
      onCarNearChange?.(carDistance < 4.2);
    } else {
      onCarNearChange?.(false);
    }

    let nearest = null;
    let nearestDistance = 4.8;
    if (!driveMode) {
      STATIONS.forEach((station) => {
        const distance = Math.hypot(position.x - station.position[0], position.z - station.position[2]);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearest = station.id;
        }
      });
    }
    if (nearest !== nearRef.current) {
      nearRef.current = nearest;
      onNearChange?.(nearest);
    }

    if (state.clock.elapsedTime - lastReport.current > 0.12) {
      lastReport.current = state.clock.elapsedTime;
      onPlayerMove?.({ x: position.x, z: position.z });
    }

    const distance = 10.5;
    const height = 6.8 + pitch.current * 7;
    const desired = new THREE.Vector3(
      position.x + Math.sin(yaw.current) * distance,
      height,
      position.z + Math.cos(yaw.current) * distance
    );
    camera.position.lerp(desired, 1 - Math.pow(0.0005, dt));
    camera.lookAt(position.x, 2.15, position.z);
  });

  const projectMap = new Map(projects.map((project) => [project.id, project]));
  return (
    <>
      <Sky distance={450000} sunPosition={night ? [-100, -8, -100] : [48, 38, 24]} turbidity={night ? 10 : 4} rayleigh={night ? 0.35 : 1.4} />
      <ambientLight intensity={night ? 0.34 : 0.62} color={night ? '#91aeb8' : '#edf1df'} />
      <hemisphereLight intensity={night ? 0.28 : 0.68} color={night ? '#799bb4' : '#e8f4ed'} groundColor="#394238" />
      <directionalLight
        castShadow
        position={[18, 28, 16]}
        intensity={night ? 0.52 : 2.15}
        color={night ? '#93afca' : '#fff1cf'}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-38}
        shadow-camera-right={38}
        shadow-camera-top={38}
        shadow-camera-bottom={-38}
      />
      <UniverseGround night={night} />
      {STATIONS.map((station) => (
        <ProjectExhibit
          key={station.id}
          station={station}
          project={projectMap.get(station.id)}
          onOpen={onOpenProject}
        />
      ))}
      <UniverseCar carRef={carRef} visible />
      <Robot playerRef={playerRef} movingRef={movingRef} runRef={runRef} visible={!driveMode} />
      <ContactShadows position={[0, 0.01, 0]} opacity={0.38} scale={96} blur={2.4} far={18} />
    </>
  );
}

export default function World3D(props) {
  const [ready, setReady] = useState(false);
  return (
    <div className="dw3d-canvas">
      {!ready && <div className="dw3d-loading" aria-label="Loading 3D developer universe"><span /> Loading developer universe</div>}
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 7.2, 38], fov: 48, near: 0.1, far: 220 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = props.timeMode === 'night' ? 0.76 : 1.05;
          gl.domElement.style.touchAction = 'none';
          setReady(true);
          props.onReady?.();
        }}
      >
        <Suspense fallback={null}>
          <Universe {...props} />
        </Suspense>
      </Canvas>
    </div>
  );
}
