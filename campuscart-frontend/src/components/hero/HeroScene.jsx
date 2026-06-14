// campuscart-frontend/src/components/hero/HeroScene.jsx

import { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame }          from '@react-three/fiber';
import { Float, Environment, Text3D, Center } from '@react-three/drei';
import * as THREE from 'three';

// ── Floating item: a rounded box with emoji texture label ──────────────────
const FloatingItem = ({ position, emoji, color, speed = 1, rotSpeed = 0.5 }) => {
  const meshRef = useRef();

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y += 0.005 * rotSpeed;
    meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * speed * 0.3) * 0.1;
  });

  return (
    <Float speed={speed} rotationIntensity={0.3} floatIntensity={0.8} position={position}>
      <mesh ref={meshRef} castShadow>
        <boxGeometry args={[0.7, 0.7, 0.12]} />
        <meshStandardMaterial color={color} roughness={0.2} metalness={0.1} />
      </mesh>
    </Float>
  );
};

// ── Particle field ─────────────────────────────────────────────────────────
const Particles = () => {
  const count = 80;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3]     = (Math.random() - 0.5) * 20;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 10;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
    }
    return arr;
  }, []);

  const pointsRef = useRef();
  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.02;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count}
          array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#a5b4fc" transparent opacity={0.6} />
    </points>
  );
};

// ── Main 3D scene ──────────────────────────────────────────────────────────
const Scene = ({ mouseX, mouseY }) => {
  const groupRef = useRef();

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += (mouseX * 0.3 - groupRef.current.rotation.y) * 0.05;
      groupRef.current.rotation.x += (mouseY * 0.1 - groupRef.current.rotation.x) * 0.05;
    }
  });

  const items = [
    { pos: [-3.5, 1.5,  0],   color: '#818cf8', speed: 1.2, rot: 0.8 },
    { pos: [ 3.2, 1.2,  0.5], color: '#34d399', speed: 0.9, rot: 0.6 },
    { pos: [-2.0, -1.2, 0.5], color: '#f472b6', speed: 1.4, rot: 1.0 },
    { pos: [ 2.8, -0.8, -0.3],color: '#fb923c', speed: 1.1, rot: 0.7 },
    { pos: [-4.0, -0.2, 0.3], color: '#60a5fa', speed: 0.8, rot: 0.5 },
    { pos: [ 4.2, 0.5, -0.2], color: '#c084fc', speed: 1.3, rot: 0.9 },
    { pos: [ 0.5, 2.2,  0.8], color: '#fbbf24', speed: 1.0, rot: 0.7 },
    { pos: [-1.0,-2.0, -0.2], color: '#4ade80', speed: 1.5, rot: 1.1 },
  ];

  return (
    <group ref={groupRef}>
      <Particles />
      {items.map((item, i) => (
        <FloatingItem
          key={i}
          position={item.pos}
          color={item.color}
          speed={item.speed}
          rotSpeed={item.rot}
        />
      ))}
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 5, 5]}   intensity={1.2} color="#a5b4fc" />
      <pointLight position={[-5, -5, 2]} intensity={0.8} color="#34d399" />
      <pointLight position={[0,  5, -5]} intensity={0.6} color="#f472b6" />
    </group>
  );
};

// ── HeroScene (exported) ───────────────────────────────────────────────────
const HeroScene = ({ mouseX = 0, mouseY = 0 }) => (
  <Canvas
    camera={{ position: [0, 0, 7], fov: 60 }}
    dpr={[1, 1.5]}
    style={{ background: 'transparent' }}
    gl={{ antialias: true, alpha: true }}
  >
    <Suspense fallback={null}>
      <Scene mouseX={mouseX} mouseY={mouseY} />
      <Environment preset="city" />
    </Suspense>
  </Canvas>
);

export default HeroScene;