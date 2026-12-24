import { Canvas } from '@react-three/fiber';
import { OrbitControls, Float, RoundedBox } from '@react-three/drei';

const calm = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const dark = '#0b1b33';
const glassy = { color: dark, metalness: 0.9, roughness: 0.1 };

const Wheel = ({ position, r = 0.3 }) => (
  <group position={position} rotation={[Math.PI / 2, 0, 0]}>
    <mesh><cylinderGeometry args={[r, r, 0.22, 28]} /><meshStandardMaterial color="#0f172a" roughness={0.7} /></mesh>
    <mesh><cylinderGeometry args={[r * 0.5, r * 0.5, 0.24, 20]} /><meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.3} /></mesh>
  </group>
);

function Bus({ color }) {
  return (
    <group>
      <RoundedBox args={[3.4, 1.25, 1.3]} radius={0.14} smoothness={4}><meshStandardMaterial color={color} metalness={0.3} roughness={0.35} /></RoundedBox>
      {[0.66, -0.66].map((z) => <mesh key={z} position={[-0.1, 0.25, z]}><boxGeometry args={[2.9, 0.42, 0.02]} /><meshStandardMaterial {...glassy} /></mesh>)}
      <mesh position={[1.71, 0.2, 0]}><boxGeometry args={[0.02, 0.62, 1.08]} /><meshStandardMaterial {...glassy} /></mesh>
      <mesh position={[0, 0.64, 0]}><boxGeometry args={[3.1, 0.04, 0.9]} /><meshStandardMaterial color="#f8fafc" /></mesh>
      {[0.45, -0.45].map((z) => <mesh key={z} position={[1.71, -0.35, z]}><sphereGeometry args={[0.09, 16, 16]} /><meshStandardMaterial color="#fff7cc" emissive="#fde68a" emissiveIntensity={1.2} /></mesh>)}
      {[-1.1, 1.1].flatMap((x) => [-0.62, 0.62].map((z) => <Wheel key={`${x}${z}`} position={[x, -0.65, z]} />))}
    </group>
  );
}

function Train({ color }) {
  return (
    <group scale={0.82}>
      <RoundedBox args={[3.2, 1.15, 1.1]} radius={0.16} smoothness={4} position={[0.6, 0, 0]}><meshStandardMaterial color={color} metalness={0.35} roughness={0.3} /></RoundedBox>
      <mesh position={[2.15, -0.05, 0]} scale={[0.75, 0.55, 0.55]}><sphereGeometry args={[1, 32, 24]} /><meshStandardMaterial color={color} metalness={0.35} roughness={0.3} /></mesh>
      <mesh position={[2.55, 0.12, 0]}><boxGeometry args={[0.3, 0.3, 0.8]} /><meshStandardMaterial {...glassy} /></mesh>
      {[0.56, -0.56].map((z) => <mesh key={z} position={[0.5, 0.18, z]}><boxGeometry args={[2.4, 0.36, 0.02]} /><meshStandardMaterial {...glassy} /></mesh>)}
      <mesh position={[0.6, -0.2, 0]}><boxGeometry args={[3.25, 0.08, 1.12]} /><meshStandardMaterial color="#f8fafc" /></mesh>
      <RoundedBox args={[2.2, 1.05, 1.0]} radius={0.14} smoothness={4} position={[-2.2, 0, 0]}><meshStandardMaterial color="#e2e8f0" metalness={0.3} roughness={0.35} /></RoundedBox>
      {[0.51, -0.51].map((z) => <mesh key={z} position={[-2.2, 0.18, z]}><boxGeometry args={[1.9, 0.36, 0.02]} /><meshStandardMaterial {...glassy} /></mesh>)}
      <mesh position={[-0.95, -0.05, 0]}><boxGeometry args={[0.35, 0.12, 0.12]} /><meshStandardMaterial color="#475569" /></mesh>
      <mesh position={[-0.8, -0.72, 0]}><boxGeometry args={[6, 0.06, 0.9]} /><meshStandardMaterial color="#64748b" /></mesh>
      {[-3, -1.6, 0, 1.4, 2.1].map((x) => [-0.5, 0.5].map((z) => <Wheel key={`${x}${z}`} position={[x, -0.68, z]} r={0.24} />))}
    </group>
  );
}

function Plane({ color }) {
  const metal = <meshStandardMaterial color="#f8fafc" metalness={0.35} roughness={0.3} />;
  return (
    <group scale={0.95}>
      <mesh rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.38, 2.7, 8, 28]} />{metal}</mesh>
      <mesh position={[1.75, 0.1, 0]}><boxGeometry args={[0.25, 0.14, 0.5]} /><meshStandardMaterial {...glassy} /></mesh>
      <mesh position={[0, -0.02, 0.05]}><boxGeometry args={[0.9, 0.06, 4.4]} /><meshStandardMaterial color={color} metalness={0.4} roughness={0.35} /></mesh>
      <mesh position={[-1.6, 0.55, 0]}><boxGeometry args={[0.6, 0.95, 0.07]} /><meshStandardMaterial color={color} metalness={0.4} roughness={0.35} /></mesh>
      <mesh position={[-1.65, 0.05, 0]}><boxGeometry args={[0.45, 0.05, 1.5]} /><meshStandardMaterial color={color} metalness={0.4} roughness={0.35} /></mesh>
      {[1.1, -1.1].map((z) => (
        <mesh key={z} position={[0.25, -0.22, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.17, 0.17, 0.7, 20]} /><meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} /></mesh>
      ))}
      {[-0.9, -0.5, -0.1, 0.3, 0.7, 1.1].flatMap((x) => [0.385, -0.385].map((z) => <mesh key={`${x}${z}`} position={[x, 0.1, z]}><boxGeometry args={[0.14, 0.1, 0.02]} /><meshStandardMaterial {...glassy} /></mesh>))}
    </group>
  );
}

const models = { bus: Bus, train: Train, flight: Plane };

// Drag (mouse or finger) to rotate. It also turns slowly and floats on its own.
export default function TransportModel({ type, color, selected }) {
  const Model = models[type];
  const motion = !calm();
  return (
    <Canvas camera={{ position: [0, 1.5, 6.4], fov: 42 }} dpr={[1, 2]} aria-hidden="true">
      <ambientLight intensity={1.1} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} />
      <directionalLight position={[-4, 2, -3]} intensity={0.8} color="#93c5fd" />
      <Float speed={motion ? 1.4 : 0} rotationIntensity={0.12} floatIntensity={motion ? 0.6 : 0}>
        <group scale={selected ? 1.1 : 1} rotation={[0.12, -0.6, 0]}><Model color={color} /></group>
      </Float>
      <OrbitControls enableZoom={false} enablePan={false} autoRotate={motion} autoRotateSpeed={selected ? 2.4 : 1} minPolarAngle={Math.PI / 3} maxPolarAngle={Math.PI / 1.8} />
    </Canvas>
  );
}
