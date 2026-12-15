import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Html, RoundedBox, Sky } from '@react-three/drei';

const HOUSE = {
  width: 42,
  depth: 30,
  wallHeight: 7.2,
};

const PROJECT_LAYOUT = [
  { id: 'goomel', position: [-13.8, 3.3, -12.88], rotation: 0 },
  { id: 'pink-fashion', position: [-7.2, 3.3, -12.88], rotation: 0 },
  { id: 'nardis-shop', position: [-0.6, 3.3, -12.88], rotation: 0 },
  { id: 'summer-tutor', position: [6, 3.3, -12.88], rotation: 0 },
  { id: 'personal-portfolio', position: [12.6, 3.3, -12.88], rotation: 0 },
];

function isBlocked(x, z, radius = 0.75) {
  const halfW = HOUSE.width / 2;
  const halfD = HOUSE.depth / 2;
  const insideFrontDoor = z > halfD - radius && Math.abs(x) < 2.4;
  if (x < -halfW + radius || x > halfW - radius) return true;
  if (z < -halfD + radius || (z > halfD - radius && !insideFrontDoor)) return true;

  // Inner walls: three rooms, with actual doorway gaps.
  if (x > -20.8 && x < -12.8 && !(z > -2.2 && z < 2.2)) return true;
  if (x > 12.8 && x < 20.8 && !(z > -2.2 && z < 2.2)) return true;

  // Furniture collision.
  const obstacles = [
    [-8.2, 4.2, 4.8, 1.6],
    [8.2, 4.2, 4.8, 1.6],
    [0, -1.4, 3.1, 1.7],
    [14.8, -8.2, 4.8, 1.4],
  ];
  return obstacles.some(([cx, cz, hw, hd]) =>
    Math.abs(x - cx) < hw + radius && Math.abs(z - cz) < hd + radius
  );
}

function Wall({ position, size, color = '#d9cfbd' }) {
  return (
    <mesh castShadow receiveShadow position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.82} />
    </mesh>
  );
}

function Door({ position, rotation = 0, open = false, accent = '#7a4b32' }) {
  const doorRef = useRef();
  useFrame((state, dt) => {
    if (!doorRef.current) return;
    const target = open ? -Math.PI * 0.72 : 0;
    doorRef.current.rotation.y = THREE.MathUtils.lerp(
      doorRef.current.rotation.y,
      target,
      1 - Math.pow(0.0008, dt)
    );
  });
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow position={[0, 3.2, 0]}>
        <boxGeometry args={[4.7, 6.4, 0.24]} />
        <meshStandardMaterial color="#bcae96" roughness={0.75} />
      </mesh>
      <group ref={doorRef} position={[-1.95, 0, 0.16]}>
        <mesh castShadow position={[1.95, 2.55, 0]}>
          <RoundedBox args={[3.7, 5.1, 0.18]} radius={0.12} smoothness={3}>
            <meshStandardMaterial color={accent} roughness={0.48} metalness={0.05} />
          </RoundedBox>
        </mesh>
        <mesh position={[3.28, 2.55, 0.18]}>
          <sphereGeometry args={[0.11, 16, 12]} />
          <meshStandardMaterial color="#d6b66b" metalness={0.72} roughness={0.22} />
        </mesh>
      </group>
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
      {[
        [0, 1.55, 0, 0],
        [-0.48, 1.38, 0.2, -0.45],
        [0.48, 1.36, -0.12, 0.45],
        [-0.18, 1.95, 0.05, -0.18],
        [0.22, 1.82, -0.24, 0.22],
      ].map(([x, y, z, rot], index) => (
        <mesh key={index} castShadow position={[x, y, z]} rotation={[0.25, 0, rot]}>
          <sphereGeometry args={[0.62, 12, 8]} />
          <meshStandardMaterial color={index % 2 ? '#557b4a' : '#6f9658'} roughness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

function Sofa({ position, color = '#9d8265' }) {
  return (
    <group position={position}>
      <mesh castShadow position={[0, 0.95, 0]}>
        <RoundedBox args={[8.2, 1.7, 3]} radius={0.38} smoothness={5}>
          <meshStandardMaterial color={color} roughness={0.72} />
        </RoundedBox>
      </mesh>
      <mesh castShadow position={[0, 2.15, -1.22]}>
        <RoundedBox args={[8.2, 2.5, 0.55]} radius={0.28} smoothness={5}>
          <meshStandardMaterial color={color} roughness={0.72} />
        </RoundedBox>
      </mesh>
      {[-3.85, 3.85].map((x) => (
        <mesh key={x} castShadow position={[x, 1.35, 0]}>
          <RoundedBox args={[0.48, 2.2, 3.1]} radius={0.22} smoothness={4}>
            <meshStandardMaterial color={color} roughness={0.72} />
          </RoundedBox>
        </mesh>
      ))}
      {[-2.4, 0, 2.4].map((x) => (
        <mesh key={x} castShadow position={[x, 1.3, 0.2]}>
          <boxGeometry args={[0.12, 1.35, 2.55]} />
          <meshStandardMaterial color="#bba990" roughness={0.78} />
        </mesh>
      ))}
    </group>
  );
}

function Armchair({ position, rotation = 0, color = '#5b6d78' }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow position={[0, 1.15, 0]}>
        <RoundedBox args={[3.2, 2.1, 2.7]} radius={0.32} smoothness={5}>
          <meshStandardMaterial color={color} roughness={0.68} />
        </RoundedBox>
      </mesh>
      <mesh castShadow position={[0, 2.35, -1.05]}>
        <RoundedBox args={[3.2, 2.2, 0.55]} radius={0.26} smoothness={5}>
          <meshStandardMaterial color={color} roughness={0.68} />
        </RoundedBox>
      </mesh>
      {[-1.55, 1.55].map((x) => (
        <mesh key={x} castShadow position={[x, 1.45, 0]}>
          <boxGeometry args={[0.32, 1.7, 2.6]} />
          <meshStandardMaterial color={color} roughness={0.68} />
        </mesh>
      ))}
    </group>
  );
}

function CoffeeTable({ position }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 1.2, 0]}>
        <cylinderGeometry args={[2.4, 2.4, 0.18, 32]} />
        <meshStandardMaterial color="#a67c52" roughness={0.38} />
      </mesh>
      {[[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2]].map(([x, z], i) => (
        <mesh key={i} castShadow position={[x, 0.6, z]}>
          <cylinderGeometry args={[0.08, 0.13, 1.2, 12]} />
          <meshStandardMaterial color="#3a3028" roughness={0.5} />
        </mesh>
      ))}
      <mesh castShadow position={[0.4, 1.48, 0]}>
        <boxGeometry args={[1.25, 0.09, 0.82]} />
        <meshStandardMaterial color="#e7dec9" roughness={0.58} />
      </mesh>
    </group>
  );
}

function Bookshelf({ position, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow position={[0, 3.2, 0]}>
        <boxGeometry args={[7, 6.4, 1.1]} />
        <meshStandardMaterial color="#4b3528" roughness={0.78} />
      </mesh>
      {[1.2, 3.2, 5.2].map((y) => (
        <mesh key={y} position={[0, y, 0.58]}>
          <boxGeometry args={[6.7, 0.16, 0.25]} />
          <meshStandardMaterial color="#7d5a40" roughness={0.76} />
        </mesh>
      ))}
      {[0.7, 1.9, 3.1, 4.3].map((x) => (
        <group key={x}>
          {[1.55, 3.55, 5.55].map((y) => (
            <mesh key={y} castShadow position={[x, y, 0.62]}>
              <boxGeometry args={[0.34, 0.9 + (x % 1) * 0.35, 0.25]} />
              <meshStandardMaterial
                color={['#b75f48', '#667a68', '#d5b678', '#5d6f8b'][Math.abs(Math.round(x)) % 4]}
                roughness={0.72}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Workstation({ position, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow receiveShadow position={[0, 2.1, 0]}>
        <RoundedBox args={[8.4, 0.32, 3.4]} radius={0.12} smoothness={4}>
          <meshStandardMaterial color="#5a4a3d" roughness={0.42} />
        </RoundedBox>
      </mesh>
      {[[-3.5, -1.2], [3.5, -1.2], [-3.5, 1.2], [3.5, 1.2]].map(([x, z], i) => (
        <mesh key={i} castShadow position={[x, 1, z]}>
          <boxGeometry args={[0.22, 2, 0.22]} />
          <meshStandardMaterial color="#272c32" metalness={0.35} roughness={0.45} />
        </mesh>
      ))}
      <mesh castShadow position={[0, 3.75, -0.75]} rotation={[-0.08, 0, 0]}>
        <RoundedBox args={[5.2, 3.15, 0.18]} radius={0.18} smoothness={5}>
          <meshStandardMaterial color="#171b22" metalness={0.22} roughness={0.22} />
        </RoundedBox>
      </mesh>
      <mesh position={[0, 3.75, -0.64]}>
        <planeGeometry args={[4.82, 2.78]} />
        <meshStandardMaterial color="#22384a" emissive="#365f78" emissiveIntensity={0.55} roughness={0.25} />
      </mesh>
      <mesh castShadow position={[0, 2.35, 0.95]}>
        <boxGeometry args={[3.2, 0.12, 1.05]} />
        <meshStandardMaterial color="#ded7ca" roughness={0.45} />
      </mesh>
      {[-1.2, -0.6, 0, 0.6, 1.2].map((x) => (
        <mesh key={x} position={[x, 2.43, 0.95]}>
          <boxGeometry args={[0.42, 0.035, 0.72]} />
          <meshStandardMaterial color="#4b5058" roughness={0.45} />
        </mesh>
      ))}
    </group>
  );
}

function ProfilePortrait({ name = 'Melat Mulubrhan', position = [0, 5.6, -14.78] }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <cylinderGeometry args={[2.2, 2.2, 0.22, 48]} />
        <meshStandardMaterial color="#bda879" metalness={0.25} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0, 0.13]}>
        <circleGeometry args={[1.92, 48]} />
        <meshStandardMaterial color="#f2eee3" roughness={0.55} />
      </mesh>
      <Html transform position={[0, 0, 0.18]} distanceFactor={12} zIndexRange={[20, 0]}>
        <img
          className="dw-house-profile"
          src="/melat-classic-github-avatar.jpg?v=20261214"
          alt="Portrait of Melat Mulubrhan"
        />
      </Html>
      <Html position={[0, -2.85, 0]} center distanceFactor={10} zIndexRange={[18, 0]}>
        <div className="dw-house-nameplate">
          <strong>{name}</strong>
          <span>Developer · Software Engineering</span>
        </div>
      </Html>
    </group>
  );
}

function ProjectFrame({ project, position, rotation = 0, onOpen }) {
  if (!project) return null;
  const screenshot = project.image?.src || project.screenshots?.[0]?.src;
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow position={[0, 0, -0.05]}>
        <boxGeometry args={[5.3, 3.8, 0.22]} />
        <meshStandardMaterial color="#5d4b38" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[4.75, 3.25]} />
        <meshStandardMaterial color="#f2ead8" roughness={0.62} />
      </mesh>
      {screenshot && (
        <Html transform position={[0, 0.15, 0.15]} distanceFactor={10} zIndexRange={[18, 0]}>
          <button
            type="button"
            className="dw-house-project-frame"
            onClick={() => onOpen(project.id)}
            aria-label={`Open ${project.title}`}
          >
            <img src={screenshot} alt={project.title} />
            <span>{project.title}</span>
          </button>
        </Html>
      )}
    </group>
  );
}

function Window({ position, rotation = 0, night }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow>
        <boxGeometry args={[5.2, 4.2, 0.18]} />
        <meshStandardMaterial color="#ece7da" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.12]}>
        <planeGeometry args={[4.55, 3.55]} />
        <meshStandardMaterial
          color={night ? '#314c6c' : '#91bdcb'}
          emissive={night ? '#758db1' : '#000'}
          emissiveIntensity={night ? 0.35 : 0}
          roughness={0.18}
          metalness={0.12}
        />
      </mesh>
      {[-1.15, 1.15].map((x) => (
        <mesh key={x} position={[x, 0, 0.22]}>
          <boxGeometry args={[0.12, 3.6, 0.08]} />
          <meshStandardMaterial color="#f2eee3" roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.22]}>
        <boxGeometry args={[4.58, 0.12, 0.08]} />
        <meshStandardMaterial color="#f2eee3" roughness={0.5} />
      </mesh>
    </group>
  );
}

function GirlRobot({ playerRef, movingRef }) {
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
    <group ref={playerRef} position={[0, 0, 11]}>
      <mesh castShadow position={[0, 2.05, 0]}>
        <capsuleGeometry args={[0.68, 1.1, 8, 16]} />
        <meshStandardMaterial color="#c8a8d1" metalness={0.16} roughness={0.38} />
      </mesh>
      <mesh castShadow position={[0, 1.08, 0]}>
        <coneGeometry args={[0.72, 1.25, 16]} />
        <meshStandardMaterial color="#3d5068" metalness={0.12} roughness={0.44} />
      </mesh>
      <mesh castShadow position={[0, 3.36, 0]}>
        <sphereGeometry args={[0.62, 20, 16]} />
        <meshStandardMaterial color="#d2ad92" roughness={0.48} />
      </mesh>
      <mesh castShadow position={[0, 3.58, -0.05]}>
        <sphereGeometry args={[0.66, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.68]} />
        <meshStandardMaterial color="#26304a" roughness={0.58} />
      </mesh>
      {[-0.21, 0.21].map((x) => (
        <mesh key={x} position={[x, 3.38, 0.52]}>
          <sphereGeometry args={[0.09, 12, 8]} />
          <meshStandardMaterial color="#69c9c8" emissive="#69c9c8" emissiveIntensity={0.45} />
        </mesh>
      ))}
      <group ref={leftArm} position={[-0.82, 2.18, 0]}>
        <mesh castShadow position={[0, -0.48, 0]}>
          <capsuleGeometry args={[0.16, 0.88, 6, 12]} />
          <meshStandardMaterial color="#c8a8d1" roughness={0.42} />
        </mesh>
      </group>
      <group ref={rightArm} position={[0.82, 2.18, 0]}>
        <mesh castShadow position={[0, -0.48, 0]}>
          <capsuleGeometry args={[0.16, 0.88, 6, 12]} />
          <meshStandardMaterial color="#c8a8d1" roughness={0.42} />
        </mesh>
      </group>
      <group ref={leftLeg} position={[-0.36, 0.62, 0]}>
        <mesh castShadow position={[0, -0.22, 0]}>
          <capsuleGeometry args={[0.22, 0.82, 6, 12]} />
          <meshStandardMaterial color="#293653" roughness={0.46} />
        </mesh>
      </group>
      <group ref={rightLeg} position={[0.36, 0.62, 0]}>
        <mesh castShadow position={[0, -0.22, 0]}>
          <capsuleGeometry args={[0.22, 0.82, 6, 12]} />
          <meshStandardMaterial color="#293653" roughness={0.46} />
        </mesh>
      </group>
    </group>
  );
}

function House({ projects, night, nearId, onOpenProject }) {
  const projectMap = useMemo(() => new Map(projects.map((project) => [project.id, project])), [projects]);

  return (
    <group>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
        <planeGeometry args={[HOUSE.width, HOUSE.depth]} />
        <meshStandardMaterial color="#d7c2a2" roughness={0.72} />
      </mesh>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <ringGeometry args={[4.5, 5.2, 48]} />
        <meshStandardMaterial color="#bda88a" roughness={0.75} />
      </mesh>

      {/* Exterior walls with real openings */}
      <Wall position={[-20.7, 3.6, 0]} size={[0.28, 7.2, 30]} />
      <Wall position={[20.7, 3.6, 0]} size={[0.28, 7.2, 30]} />
      <Wall position={[0, 3.6, -14.86]} size={[41.7, 7.2, 0.28]} />
      <Wall position={[0, 6.45, 14.86]} size={[41.7, 1.5, 0.28]} />
      <Wall position={[-14.5, 3.6, 14.86]} size={[12.7, 7.2, 0.28]} />
      <Wall position={[14.5, 3.6, 14.86]} size={[12.7, 7.2, 0.28]} />

      {/* Inner room dividers with doorway gaps */}
      <Wall position={[-12.9, 3.6, 0]} size={[0.28, 7.2, 11.7]} />
      <Wall position={[-12.9, 3.6, 9.8]} size={[0.28, 7.2, 10.4]} />
      <Wall position={[12.9, 3.6, 0]} size={[0.28, 7.2, 11.7]} />
      <Wall position={[12.9, 3.6, 9.8]} size={[0.28, 7.2, 10.4]} />

      <Door position={[0, 0, 14.75]} open={nearId === 'exit'} accent="#6f4934" />
      <Door position={[-12.75, 0, 0]} rotation={Math.PI / 2} open={nearId === 'workroom'} accent="#54705f" />
      <Door position={[12.75, 0, 0]} rotation={-Math.PI / 2} open={nearId === 'gallery'} accent="#5a6680" />

      <Window position={[-20.55, 4.2, 5]} rotation={Math.PI / 2} night={night} />
      <Window position={[20.55, 4.2, 5]} rotation={-Math.PI / 2} night={night} />
      <Window position={[-7, 4.2, -14.68]} night={night} />
      <Window position={[7, 4.2, -14.68]} night={night} />

      <ProfilePortrait />

      {PROJECT_LAYOUT.map((layout) => (
        <ProjectFrame
          key={layout.id}
          project={projectMap.get(layout.id)}
          position={layout.position}
          rotation={layout.rotation}
          onOpen={onOpenProject}
        />
      ))}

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

      <mesh castShadow position={[0, 6.9, 0]} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.12, 16]} />
        <meshStandardMaterial color="#1e2328" metalness={0.5} roughness={0.32} />
      </mesh>
      {[-13, -6.5, 0, 6.5, 13].map((x) => (
        <mesh key={x} position={[x, 6.65, 0]}>
          <sphereGeometry args={[0.34, 16, 12]} />
          <meshStandardMaterial
            color="#fff1bd"
            emissive="#ffd98a"
            emissiveIntensity={night ? 2.2 : 0.7}
            roughness={0.28}
          />
        </mesh>
      ))}
    </group>
  );
}

function World({ projects, running, moveVector, resetKey, onNearChange, onOpenProject, onPlayerMove, timeMode = 'day' }) {
  const { camera, scene } = useThree();
  const playerRef = useRef();
  const keys = useRef(new Set());
  const yaw = useRef(Math.PI);
  const drag = useRef(null);
  const nearIdRef = useRef(null);
  const movingRef = useRef(false);
  const lastMoveReport = useRef(0);
  const night = timeMode === 'night';

  useEffect(() => {
    const down = (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft', 'ShiftRight'].includes(event.code)) {
        keys.current.add(event.code);
        if (!event.code.startsWith('Shift')) event.preventDefault();
      }
      if (['KeyE', 'Enter', 'Space'].includes(event.code) && running && !event.repeat) {
        event.preventDefault();
        if (nearIdRef.current?.startsWith('project:')) {
          onOpenProject(nearIdRef.current.slice(8));
        }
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
    if (playerRef.current) playerRef.current.position.set(0, 0, 11);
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
    const skyColor = night ? new THREE.Color('#1a2444') : new THREE.Color('#bfe0ed');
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
    if (length > 0) {
      ix /= length;
      iz /= length;
    }

    if (running && length > 0) {
      const sprint = keys.current.has('ShiftLeft') || keys.current.has('ShiftRight');
      const speed = sprint ? 7.2 : 4.8;
      const position = playerRef.current.position;
      let nextX = position.x + ix * speed * dt;
      let nextZ = position.z + iz * speed * dt;
      if (!isBlocked(nextX, position.z)) position.x = nextX;
      if (!isBlocked(position.x, nextZ)) position.z = nextZ;
      const targetAngle = Math.atan2(ix, iz);
      const delta = Math.atan2(Math.sin(targetAngle - playerRef.current.rotation.y), Math.cos(targetAngle - playerRef.current.rotation.y));
      playerRef.current.rotation.y += delta * Math.min(1, dt * 10);
      movingRef.current = true;
    } else {
      movingRef.current = false;
    }

    const position = playerRef.current.position;
    let nearest = null;
    let nearestDistance = 5.2;
    PROJECT_LAYOUT.forEach((layout) => {
      const distance = Math.hypot(position.x - layout.position[0], position.z - (-11));
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = `project:${layout.id}`;
      }
    });
    if (Math.abs(position.z - 11) < 4.2 && position.x < 2 && position.x > -2) nearest = 'exit';
    if (Math.abs(position.x + 12.9) < 4.2 && Math.abs(position.z) < 4.2) nearest = 'workroom';
    if (Math.abs(position.x - 12.9) < 4.2 && Math.abs(position.z) < 4.2) nearest = 'gallery';
    if (nearest !== nearIdRef.current) {
      nearIdRef.current = nearest;
      onNearChange(nearest?.startsWith('project:')
        ? nearest.slice(8)
        : nearest);
    }

    if (state.clock.elapsedTime - lastMoveReport.current > 0.12) {
      lastMoveReport.current = state.clock.elapsedTime;
      onPlayerMove({ x: position.x, z: position.z });
    }

    const offset = new THREE.Vector3(
      Math.sin(yaw.current) * 10,
      7.2,
      Math.cos(yaw.current) * 10
    );
    camera.position.lerp(position.clone().add(offset), 1 - Math.pow(0.0008, dt));
    camera.lookAt(position.x, 2.4, position.z);
  });

  return (
    <>
      <Sky
        distance={450000}
        sunPosition={night ? [-100, -8, -100] : [100, 45, 70]}
        turbidity={night ? 12 : 5}
        rayleigh={night ? 0.4 : 1.6}
      />
      <ambientLight intensity={night ? 0.42 : 0.72} color={night ? '#a4b9df' : '#fff6df'} />
      <hemisphereLight
        intensity={night ? 0.38 : 0.78}
        color={night ? '#9fb8dd' : '#f1f7ff'}
        groundColor="#5f513f"
      />
      <directionalLight
        castShadow
        position={[12, 16, 10]}
        intensity={night ? 0.65 : 2.2}
        color={night ? '#a9c7ff' : '#fff1d2'}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      {[-13, 0, 13].map((x) => (
        <pointLight
          key={x}
          position={[x, 6.2, 0]}
          intensity={night ? 2.1 : 1.35}
          distance={15}
          color="#ffdba0"
          decay={2}
        />
      ))}
      <House projects={projects} night={night} nearId={nearIdRef.current} onOpenProject={onOpenProject} />
      <GirlRobot playerRef={playerRef} movingRef={movingRef} />
      <ContactShadows position={[0, 0.01, 0]} opacity={0.42} scale={48} blur={2.8} far={12} />
    </>
  );
}

export default function World3D(props) {
  const [ready, setReady] = useState(false);
  return (
    <div className="dw3d-canvas">
      {!ready && (
        <div className="dw3d-loading" aria-label="Loading developer house">
          <span /> Furnishing developer house
        </div>
      )}
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 7.2, 21], fov: 48, near: 0.1, far: 150 }}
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
