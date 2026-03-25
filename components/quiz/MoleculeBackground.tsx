'use client'

import { useRef, useMemo, useEffect, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// ── Fresnel atom shader ─────────────────────────────
const atomVertexShader = /* glsl */`
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const atomFragmentShader = /* glsl */`
  uniform vec3 uColor;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 3.0);
    vec3 core = uColor * 0.8;
    vec3 rim = uColor * fresnel * 3.0;
    vec3 lightDir = normalize(vec3(0.3, 1.0, 0.5));
    float spec = pow(max(dot(reflect(-lightDir, vNormal), vViewDir), 0.0), 24.0);
    vec3 specColor = vec3(0.6, 0.7, 1.0) * spec * 0.6;
    gl_FragColor = vec4(core + rim + specColor, 0.9);
  }
`

// ── Molecule definitions ────────────────────────────
interface AtomDef { pos: [number, number, number]; radius: number; color: string }
interface BondDef { from: number; to: number }
interface MoleculeDef { atoms: AtomDef[]; bonds: BondDef[] }

// Benzene ring (hexagonal)
const benzene: MoleculeDef = {
  atoms: [
    { pos: [1, 0, 0], radius: 0.12, color: '#3B82F6' },
    { pos: [0.5, 0.866, 0], radius: 0.12, color: '#7C3AED' },
    { pos: [-0.5, 0.866, 0], radius: 0.12, color: '#3B82F6' },
    { pos: [-1, 0, 0], radius: 0.12, color: '#818CF8' },
    { pos: [-0.5, -0.866, 0], radius: 0.12, color: '#3B82F6' },
    { pos: [0.5, -0.866, 0], radius: 0.12, color: '#7C3AED' },
  ],
  bonds: [
    { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 },
    { from: 3, to: 4 }, { from: 4, to: 5 }, { from: 5, to: 0 },
  ],
}

// Tetrahedral (methane-like)
const tetra: MoleculeDef = {
  atoms: [
    { pos: [0, 0, 0], radius: 0.18, color: '#60A5FA' },
    { pos: [0.8, 0.8, 0.8], radius: 0.1, color: '#818CF8' },
    { pos: [-0.8, -0.8, 0.8], radius: 0.1, color: '#7C3AED' },
    { pos: [0.8, -0.8, -0.8], radius: 0.1, color: '#818CF8' },
    { pos: [-0.8, 0.8, -0.8], radius: 0.1, color: '#3B82F6' },
  ],
  bonds: [
    { from: 0, to: 1 }, { from: 0, to: 2 }, { from: 0, to: 3 }, { from: 0, to: 4 },
  ],
}

// Chain molecule
const chain: MoleculeDef = {
  atoms: [
    { pos: [-1.2, 0, 0], radius: 0.14, color: '#7C3AED' },
    { pos: [-0.4, 0.5, 0.3], radius: 0.1, color: '#3B82F6' },
    { pos: [0.4, 0, -0.2], radius: 0.14, color: '#818CF8' },
    { pos: [1.2, 0.4, 0.1], radius: 0.1, color: '#60A5FA' },
    { pos: [2.0, -0.1, 0.4], radius: 0.12, color: '#7C3AED' },
  ],
  bonds: [
    { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 }, { from: 3, to: 4 },
  ],
}

// Double ring (naphthalene-like)
const doubleRing: MoleculeDef = {
  atoms: [
    // Ring 1
    { pos: [0.5, 0.866, 0], radius: 0.1, color: '#3B82F6' },
    { pos: [-0.5, 0.866, 0], radius: 0.1, color: '#818CF8' },
    { pos: [-1, 0, 0], radius: 0.1, color: '#7C3AED' },
    { pos: [-0.5, -0.866, 0], radius: 0.1, color: '#3B82F6' },
    { pos: [0.5, -0.866, 0], radius: 0.1, color: '#818CF8' },
    { pos: [1, 0, 0], radius: 0.1, color: '#3B82F6' },
    // Ring 2 (shared edge 5-0)
    { pos: [2, 0, 0], radius: 0.1, color: '#7C3AED' },
    { pos: [2.5, 0.866, 0], radius: 0.1, color: '#60A5FA' },
    { pos: [1.5, 0.866, 0], radius: 0.1, color: '#3B82F6' },
  ],
  bonds: [
    { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 },
    { from: 3, to: 4 }, { from: 4, to: 5 }, { from: 5, to: 0 },
    { from: 5, to: 6 }, { from: 6, to: 7 }, { from: 7, to: 8 }, { from: 8, to: 0 },
  ],
}

const MOLECULES = [benzene, tetra, chain, doubleRing]

// ── Single Molecule Component ───────────────────────
function Molecule({ def, position, scale, rotationSpeed, driftSpeed, driftOffset }: {
  def: MoleculeDef
  position: [number, number, number]
  scale: number
  rotationSpeed: number
  driftSpeed: number
  driftOffset: number
}) {
  const groupRef = useRef<THREE.Group>(null)

  const atomMats = useMemo(() => def.atoms.map(a =>
    new THREE.ShaderMaterial({
      vertexShader: atomVertexShader,
      fragmentShader: atomFragmentShader,
      uniforms: {
        uColor: { value: new THREE.Color(a.color) },
        uTime: { value: 0 },
      },
      transparent: true,
      side: THREE.FrontSide,
    })
  ), [def])

  const bondMat = useMemo(() => new THREE.MeshBasicMaterial({
    color: new THREE.Color('#6366F1'),
    transparent: true,
    opacity: 0.6,
  }), [])

  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.getElapsedTime()
    // Smooth slow rotation — looks great in 3D without being distracting
    groupRef.current.rotation.y = t * rotationSpeed
    groupRef.current.rotation.x = t * rotationSpeed * 0.3 + driftOffset
    groupRef.current.rotation.z = Math.sin(t * 0.05 + driftOffset) * 0.15
    // Gentle glide — slow and smooth, not bouncy
    groupRef.current.position.y = position[1] + Math.sin(t * driftSpeed * 0.4 + driftOffset) * 0.3
    groupRef.current.position.x = position[0] + Math.cos(t * driftSpeed * 0.3 + driftOffset) * 0.2
  })

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Atoms */}
      {def.atoms.map((atom, i) => (
        <mesh key={`a${i}`} position={atom.pos} material={atomMats[i]}>
          <sphereGeometry args={[atom.radius, 16, 12]} />
        </mesh>
      ))}
      {/* Bonds */}
      {def.bonds.map((bond, i) => {
        const from = new THREE.Vector3(...def.atoms[bond.from].pos)
        const to = new THREE.Vector3(...def.atoms[bond.to].pos)
        const mid = new THREE.Vector3().addVectors(from, to).multiplyScalar(0.5)
        const length = from.distanceTo(to)
        const dir = new THREE.Vector3().subVectors(to, from).normalize()
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
        return (
          <mesh key={`b${i}`} position={mid} quaternion={quat} material={bondMat}>
            <cylinderGeometry args={[0.02, 0.02, length, 4]} />
          </mesh>
        )
      })}
    </group>
  )
}

// ── Scene ───────────────────────────────────────────
function MoleculeScene() {
  const sceneRef = useRef<THREE.Group>(null)
  const { size } = useThree()

  // No mouse interaction — just smooth autonomous rotation
  useFrame((state) => {
    if (!sceneRef.current) return
    sceneRef.current.rotation.y = state.clock.getElapsedTime() * 0.02
  })

  const isMobile = size.width < 768

  // Many molecules scattered everywhere, bouncing
  const moleculeInstances = useMemo(() => {
    const count = isMobile ? 6 : 12
    const defs = [benzene, tetra, chain, doubleRing]
    const instances = []
    for (let i = 0; i < count; i++) {
      instances.push({
        def: defs[i % defs.length],
        position: [
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 8,
          -1 - Math.random() * 4,
        ] as [number, number, number],
        scale: 0.4 + Math.random() * 0.5,
        rotationSpeed: 0.08 + Math.random() * 0.15,
        driftSpeed: 0.15 + Math.random() * 0.2,
        driftOffset: i * 1.7,
      })
    }
    return instances
  }, [isMobile])

  return (
    <group ref={sceneRef}>
      {moleculeInstances.map((mol, i) => (
        <Molecule key={i} {...mol} />
      ))}
    </group>
  )
}

export default function MoleculeBackground() {
  const [ready, setReady] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    setIsMobile(window.innerWidth < 768)
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])

  if (!ready) return null

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 0,
      pointerEvents: 'none',
      opacity: 0.5,
    }}>
      <Canvas
        camera={{ position: [0, 0, 6], fov: 50 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <fog attach="fog" args={['#070707', 8, 25]} />
        <ambientLight intensity={0.3} />
        <pointLight position={[5, 5, 5]} intensity={0.5} color="#6366F1" />
        <MoleculeScene />
      </Canvas>
    </div>
  )
}
