import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';

// Each part: [position, size, colour]
const models = {
  bus: [[[0, 0, 0], [3.2, 1.3, 1.2], '#fbbf24'], [[0, 0.25, 0], [3, 0.4, 1.22], '#14233b'], [[1.61, 0.15, 0], [0.02, 0.7, 1], '#7dd3fc']],
  train: [[[-1.1, 0, 0], [2, 1, 1], '#34d399'], [[1.1, 0, 0], [2, 1, 1], '#34d399'], [[0, 0.15, 0], [4, 0.3, 1.02], '#14233b'], [[0, -0.65, 0], [4.4, 0.15, 0.8], '#9ca3af']],
  flight: [[[0, 0, 0], [3.6, 0.6, 0.6], '#f8fafc'], [[0, -0.05, 0], [0.8, 0.1, 4], '#38bdf8'], [[-1.6, 0.55, 0], [0.5, 0.9, 0.1], '#38bdf8'], [[-1.6, 0, 0], [0.4, 0.08, 1.5], '#38bdf8']],
};

function Model({ type }) {
  const ref = useRef();
  useFrame((_, dt) => { ref.current.rotation.y += dt * 0.4; });
  return (
    <group ref={ref}>
      {type !== 'flight' && [-1.3, 1.3].flatMap((x) => [-0.6, 0.6].map((z) => (
        <mesh key={`${x}${z}`} position={[x, -0.7, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.22, 24]} /><meshStandardMaterial color="#111827" />
        </mesh>
      )))}
      {models[type].map(([p, s, c], i) => <mesh key={i} position={p}><boxGeometry args={s} /><meshStandardMaterial color={c} /></mesh>)}
    </group>
  );
}

export default function Vehicle3D({ type }) {
  return (
    <Canvas camera={{ position: [0, 2, 5.5], fov: 45 }} aria-hidden="true">
      <ambientLight intensity={1.2} /><directionalLight position={[3, 5, 4]} intensity={2} />
      <Model type={type} />
    </Canvas>
  );
}
