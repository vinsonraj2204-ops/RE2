import { useRef, type ReactNode } from 'react';
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useNavigate } from 'react-router-dom';
import { PROPERTIES } from '../data/properties';
import { LOCATIONS } from '../data/taxonomy';
import { cn } from '../lib/utils';

const HYD_LAT = 17.385;
const HYD_LON = 78.4867;
const RADIUS = 1.15;

function latLonToVec3(latDeg: number, lonDeg: number, radius: number): [number, number, number] {
  const phi = (90 - latDeg) * (Math.PI / 180);
  const theta = (lonDeg + 180) * (Math.PI / 180);
  return [
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  ];
}

interface MarkerProps {
  lat: number;
  lon: number;
  label: string;
  onSelect: () => void;
  active: boolean;
}

function Marker({ lat, lon, label, onSelect, active }: MarkerProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const position = latLonToVec3(lat, lon, RADIUS + 0.005);

  useFrame(({ clock }) => {
    if (meshRef.current) {
      const s = active ? 1.5 : 1 + Math.sin(clock.elapsedTime * 2 + lon) * 0.18;
      meshRef.current.scale.setScalar(s);
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect();
  };

  return (
    <mesh position={position} ref={meshRef} onClick={handleClick} userData={{ label }}>
      <sphereGeometry args={[0.018, 16, 16]} />
      <meshStandardMaterial
        color={active ? '#ead9ac' : '#c8a253'}
        emissive="#c8a253"
        emissiveIntensity={0.9}
      />
    </mesh>
  );
}

interface SceneProps {
  autoRotate: boolean;
  activeKey: string | null;
  onSelect: (key: string) => void;
  spinRef: { current: { manual: number; dragging: boolean } };
}

function Scene({ autoRotate, activeKey, onSelect, spinRef }: SceneProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const state = spinRef.current;
    if (state.dragging) {
      groupRef.current.rotation.y += state.manual * 0.004;
      state.manual *= 0.92;
      return;
    }
    groupRef.current.rotation.y += state.manual * 0.004;
    state.manual *= 0.9;
    if (autoRotate) groupRef.current.rotation.y += delta * 0.12;
  });

  return (
    <group ref={groupRef}>
      {/* Base sphere */}
      <mesh>
        <sphereGeometry args={[RADIUS, 48, 48]} />
        <meshStandardMaterial color="#0e4a35" roughness={0.85} metalness={0.05} />
      </mesh>
      {/* Gold wireframe latitude feel */}
      <mesh>
        <sphereGeometry args={[RADIUS + 0.004, 24, 18]} />
        <meshBasicMaterial color="#c8a253" wireframe transparent opacity={0.14} />
      </mesh>
      {/* Equatorial ring */}
      <mesh rotation={[Math.PI / 2.2, 0, 0]}>
        <torusGeometry args={[RADIUS + 0.16, 0.004, 8, 96]} />
        <meshBasicMaterial color="#d9bd7e" transparent opacity={0.5} />
      </mesh>
      {LOCATIONS.map((l) => (
        <Marker
          key={l.key}
          lat={HYD_LAT + l.latOffset}
          lon={HYD_LON + l.lonOffset}
          label={l.name}
          active={activeKey === l.key}
          onSelect={() => onSelect(l.key)}
        />
      ))}
      {/* Hyderabad core */}
      <Marker lat={HYD_LAT} lon={HYD_LON} label="Hyderabad" active={activeKey === 'core'} onSelect={() => onSelect('core')} />
    </group>
  );
}

export function LocationGlobe({
  autoRotate = true,
  className,
  onSelectLocation,
  children,
}: {
  autoRotate?: boolean;
  className?: string;
  onSelectLocation?: (key: string) => void;
  children?: ReactNode;
}) {
  const navigate = useNavigate();
  const spinRef = useRef({ manual: 0, dragging: false });
  let lastX = 0;

  const handleSelect = (key: string) => {
    if (onSelectLocation) {
      onSelectLocation(key);
      return;
    }
    if (key === 'core') navigate('/locations');
    else navigate(`/locations/${key}`);
  };

  return (
    <div className={cn('relative', className)}>
      <Canvas
        camera={{ position: [0, 0.35, 3.1], fov: 42 }}
        dpr={[1, 1.6]}
        gl={{ antialias: true, alpha: true }}
        onPointerDown={(e) => {
          spinRef.current.dragging = true;
          lastX = e.clientX;
        }}
        onPointerUp={() => {
          spinRef.current.dragging = false;
        }}
        onPointerLeave={() => {
          spinRef.current.dragging = false;
        }}
        onPointerMove={(e) => {
          if (!spinRef.current.dragging) return;
          spinRef.current.manual = (e.clientX - lastX) * 0.6;
          lastX = e.clientX;
        }}
      >
        <ambientLight intensity={0.65} />
        <directionalLight position={[4, 3, 5]} intensity={1.1} />
        <pointLight position={[-4, 2, -3]} intensity={0.5} color="#ead9ac" />
        <Scene autoRotate={autoRotate} activeKey={null} onSelect={handleSelect} spinRef={spinRef} />
      </Canvas>
      {children}
    </div>
  );
}

/** Compact legend panel rendered next to the globe. */
export function GlobeLegend({ activeKey }: { activeKey: string | null }) {
  return (
    <ul className="grid gap-1.5">
      {LOCATIONS.map((l) => {
        const count = PROPERTIES.filter((p) => p.locationKey === l.key).length;
        const active = activeKey === l.key;
        return (
          <li key={l.key}>
            <button
              type="button"
              onClick={() => {
                window.location.hash = `#/locations/${l.key}`;
              }}
              className={cn(
                'flex w-full items-center justify-between rounded-xl border px-4 py-2 text-left text-sm transition-colors',
                active
                  ? 'border-gold-500 bg-gold-500/10 text-land-950'
                  : 'border-ivory/15 text-ivory/80 hover:border-gold-500/60 hover:text-gold-300'
              )}
            >
              <span className="font-medium">{l.name}</span>
              <span className="text-[0.65rem] font-semibold tracking-widest text-gold-400">
                {count} listings
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
