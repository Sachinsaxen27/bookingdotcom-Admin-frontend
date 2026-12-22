import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Float, RoundedBox, Sparkles } from '@react-three/drei'

const Paint = ({ color }) => <meshStandardMaterial color={color} metalness={0.3} roughness={0.35} />
const Glass = () => <meshStandardMaterial color="#0c4a6e" metalness={0.8} roughness={0.1} />

const Box = ({ size, at, color, glass, radius = 0.12 }) => (
  <RoundedBox args={size} position={at} radius={Math.min(radius, Math.min(...size) / 2.1)}>
    {glass ? <Glass /> : <Paint color={color} />}
  </RoundedBox>
)

// headlight that gets brighter as the form is filled
const Lamp = ({ at, power, color = '#fde68a' }) => (
  <mesh position={at}>
    <sphereGeometry args={[0.13, 16, 16]} />
    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.2 + power * 4} />
  </mesh>
)

function Wheel({ at, r = 0.38 }) {
  const ref = useRef()
  useFrame((_, dt) => { ref.current.rotation.z -= dt * 3 })
  return (
    <group ref={ref} position={at}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[r, r, 0.25, 24]} /><Paint color="#111827" /></mesh>
      <mesh><boxGeometry args={[r * 1.1, 0.08, 0.28]} /><Paint color="#cbd5e1" /></mesh>
    </group>
  )
}

const Wheels = ({ xs, y, r }) => xs.flatMap((x) => [-0.65, 0.65].map((z) => <Wheel key={`${x}${z}`} at={[x, y, z]} r={r} />))

const Bus = ({ power }) => (
  <group>
    <Box size={[4, 1.5, 1.4]} at={[0, 0.2, 0]} color="#FFB703" radius={0.25} />
    <Box size={[3.4, 0.6, 1.44]} at={[-0.15, 0.5, 0]} glass />
    <Box size={[0.1, 0.8, 1.2]} at={[2, 0.4, 0]} glass />
    <Box size={[4.04, 0.14, 1.44]} at={[0, -0.05, 0]} color="#292447" />
    {[-0.45, 0.45].map((z) => <Lamp key={z} at={[2, -0.3, z]} power={power} />)}
    <Wheels xs={[-1.3, 1.3]} y={-0.6} />
  </group>
)

const Train = ({ power }) => (
  <group>
    <Box size={[2.6, 1.6, 1.3]} at={[-0.6, 0.25, 0]} color="#c2410c" radius={0.2} />
    <Box size={[1.5, 1.3, 1.3]} at={[1.1, 0.1, 0]} color="#ea580c" radius={0.6} />
    <Box size={[2.2, 0.5, 1.34]} at={[-0.6, 0.55, 0]} glass />
    <Box size={[0.3, 0.45, 1]} at={[1.7, 0.4, 0]} glass />
    <Box size={[4, 0.2, 1.34]} at={[0, -0.45, 0]} color="#f8fafc" />
    <Lamp at={[1.87, -0.05, 0]} power={power} />
    <Wheels xs={[-1.5, -0.7, 0.5, 1.3]} y={-0.75} r={0.27} />
  </group>
)

const Plane = ({ power }) => (
  <group>
    <mesh rotation={[0, 0, -Math.PI / 2]}><capsuleGeometry args={[0.55, 2.8, 12, 24]} /><Paint color="#f8fafc" /></mesh>
    <Box size={[0.9, 0.12, 4.6]} at={[-0.1, -0.1, 0]} color="#94a3b8" />
    <Box size={[0.5, 0.1, 1.8]} at={[-1.65, 0.15, 0]} color="#94a3b8" />
    <Box size={[0.6, 1.1, 0.12]} at={[-1.65, 0.8, 0]} color="#2563eb" />
    <Box size={[0.4, 0.25, 0.8]} at={[1.6, 0.3, 0]} glass />
    {[-1.1, 1.1].map((z) => (
      <mesh key={z} position={[0.15, -0.4, z]} rotation={[0, 0, -Math.PI / 2]}><cylinderGeometry args={[0.25, 0.2, 0.7, 20]} /><Paint color="#475569" /></mesh>
    ))}
    <Lamp at={[-0.1, -0.1, 2.3]} power={power} color="#22c55e" />
    <Lamp at={[-0.1, -0.1, -2.3]} power={power} color="#ef4444" />
    <Lamp at={[2, -0.1, 0]} power={power} />
  </group>
)

const models = { bus: Bus, train: Train, aeroplane: Plane }

// drag anywhere outside the card and buttons to spin the vehicle
function useDragRotation() {
  const target = useRef({ x: 0.05, y: -0.6 })
  useEffect(() => {
    let last = null
    const down = (e) => {
      if (!e.target.closest('form, button, input, a')) last = { x: e.clientX, y: e.clientY }
    }
    const move = (e) => {
      if (!last) return
      target.current.y += (e.clientX - last.x) * 0.01
      target.current.x = Math.max(-1, Math.min(1, target.current.x + (e.clientY - last.y) * 0.008))
      last = { x: e.clientX, y: e.clientY }
    }
    const up = () => { last = null }
    const events = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up }
    Object.entries(events).forEach(([name, fn]) => window.addEventListener(name, fn))
    return () => Object.entries(events).forEach(([name, fn]) => window.removeEventListener(name, fn))
  }, [])
  return target
}

// drives in from the left, and drives (or flies) away after login
function Journey({ type, power, leaving, still }) {
  const ref = useRef()
  const spin = useRef()
  const target = useDragRotation()
  const width = useThree((s) => s.viewport.width)
  const scale = Math.min(1.15, width / 5.6) // fits narrow screens
  const Model = models[type]
  useFrame((_, dt) => {
    const ease = Math.min(dt * 8, 1)
    spin.current.rotation.x += (target.current.x - spin.current.rotation.x) * ease
    spin.current.rotation.y += (target.current.y - spin.current.rotation.y) * ease
    const p = ref.current.position
    if (leaving) {
      p.x += dt * 9
      if (type === 'aeroplane') p.y += dt * 3
    } else {
      p.x += (0 - p.x) * Math.min(dt * 3, 1)
    }
  })
  return (
    <group ref={ref} position={[still ? 0 : -10, 0, 0]}>
      <Float speed={still ? 0 : 2} rotationIntensity={0.4} floatIntensity={1}>
        <group ref={spin} rotation={[0.05, -0.6, 0]} scale={scale}><Model power={power} /></group>
      </Float>
    </group>
  )
}

export default function Vehicle3D(props) {
  return (
    <Canvas camera={{ position: [0, 1.2, 7], fov: 40 }} dpr={[1, 2]}>
      <ambientLight intensity={1.2} />
      <directionalLight position={[4, 6, 5]} intensity={2} />
      <Journey key={props.type} {...props} />
      <Sparkles count={60} scale={[9, 4, 3]} size={3} speed={props.still ? 0 : 0.5} color="#ffffff" />
      <ContactShadows position={[0, -1.6, 0]} opacity={0.45} scale={10} blur={2.5} />
    </Canvas>
  )
}