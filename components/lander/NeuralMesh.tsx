'use client'

import { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const NODE_COUNT = 120
const MAX_DIST = 2.2
const REPEL_RADIUS = 1.8
const REPEL_FORCE = 0.006

function Particles() {
  const { size } = useThree()
  const meshRef = useRef<THREE.Points>(null)
  const linesRef = useRef<THREE.LineSegments>(null)
  const mouse = useRef(new THREE.Vector3(9999, 9999, 0))

  // Node positions (original + current)
  const [positions, velocities, origins] = useMemo(() => {
    const pos = new Float32Array(NODE_COUNT * 3)
    const vel = new Float32Array(NODE_COUNT * 3)
    const orig = new Float32Array(NODE_COUNT * 3)
    for (let i = 0; i < NODE_COUNT; i++) {
      const x = (Math.random() - 0.5) * 12
      const y = (Math.random() - 0.5) * 7
      const z = (Math.random() - 0.5) * 3
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z
      orig[i * 3] = x; orig[i * 3 + 1] = y; orig[i * 3 + 2] = z
      vel[i * 3] = (Math.random() - 0.5) * 0.004
      vel[i * 3 + 1] = (Math.random() - 0.5) * 0.004
      vel[i * 3 + 2] = 0
    }
    return [pos, vel, orig]
  }, [])

  // Line buffer. pre-allocate max possible connections
  const linePositions = useMemo(() => new Float32Array(NODE_COUNT * NODE_COUNT * 6), [])
  const lineAlphas = useMemo(() => new Float32Array(NODE_COUNT * NODE_COUNT * 2), [])

  const pointGeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return g
  }, [positions])

  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(linePositions, 3))
    g.setAttribute('alpha', new THREE.BufferAttribute(lineAlphas, 1))
    return g
  }, [linePositions, lineAlphas])

  const pointMat = useMemo(() => new THREE.PointsMaterial({
    size: 0.045,
    color: new THREE.Color('#3B82F6'),
    transparent: true,
    opacity: 0.7,
    sizeAttenuation: true,
  }), [])

  const lineMat = useMemo(() => new THREE.LineBasicMaterial({
    color: new THREE.Color('#00C8FF'),
    transparent: true,
    opacity: 0.12,
    vertexColors: false,
  }), [])

  // Mouse → 3D world coords
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / size.width) * 2 - 1
      const ny = -(e.clientY / size.height) * 2 + 1
      mouse.current.set(nx * 6, ny * 3.5, 0)
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [size])

  // Pause RAF when tab not visible. saves GPU when user switches tabs
  const paused = useRef(false)
  useEffect(() => {
    const onVisibility = () => { paused.current = document.hidden }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  useFrame(() => {
    if (paused.current) return
    const pos = pointGeo.attributes.position.array as Float32Array
    const lPos = lineGeo.attributes.position.array as Float32Array

    // Update node positions
    for (let i = 0; i < NODE_COUNT; i++) {
      const ix = i * 3
      const ox = origins[ix], oy = origins[ix + 1]

      // Drift back to origin
      velocities[ix]     += (ox - pos[ix])     * 0.0018
      velocities[ix + 1] += (oy - pos[ix + 1]) * 0.0018
      velocities[ix + 2] += (origins[ix + 2] - pos[ix + 2]) * 0.001

      // Mouse repulsion
      const dx = pos[ix] - mouse.current.x
      const dy = pos[ix + 1] - mouse.current.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < REPEL_RADIUS && dist > 0.001) {
        const f = (REPEL_RADIUS - dist) / REPEL_RADIUS * REPEL_FORCE
        velocities[ix]     += (dx / dist) * f
        velocities[ix + 1] += (dy / dist) * f
      }

      // Ambient drift
      velocities[ix]     += (Math.random() - 0.5) * 0.00008
      velocities[ix + 1] += (Math.random() - 0.5) * 0.00008

      // Damping
      velocities[ix]     *= 0.96
      velocities[ix + 1] *= 0.96
      velocities[ix + 2] *= 0.94

      pos[ix]     += velocities[ix]
      pos[ix + 1] += velocities[ix + 1]
      pos[ix + 2] += velocities[ix + 2]
    }
    pointGeo.attributes.position.needsUpdate = true

    // Build connection lines
    let lIdx = 0
    for (let i = 0; i < NODE_COUNT; i++) {
      for (let j = i + 1; j < NODE_COUNT; j++) {
        const ax = pos[i * 3], ay = pos[i * 3 + 1], az = pos[i * 3 + 2]
        const bx = pos[j * 3], by = pos[j * 3 + 1], bz = pos[j * 3 + 2]
        const d = Math.sqrt((ax-bx)**2 + (ay-by)**2 + (az-bz)**2)
        if (d < MAX_DIST) {
          lPos[lIdx++] = ax; lPos[lIdx++] = ay; lPos[lIdx++] = az
          lPos[lIdx++] = bx; lPos[lIdx++] = by; lPos[lIdx++] = bz
        }
      }
    }

    // Update draw range
    lineGeo.attributes.position.needsUpdate = true
    lineGeo.setDrawRange(0, lIdx / 3)
    if (linesRef.current) {
      // Dim lines based on node count
      ;(linesRef.current.material as THREE.LineBasicMaterial).opacity = 0.1 + (lIdx / 3 / 800) * 0.06
    }
  })

  return (
    <>
      <points ref={meshRef} geometry={pointGeo} material={pointMat} />
      <lineSegments ref={linesRef} geometry={lineGeo} material={lineMat} />
    </>
  )
}

export default function NeuralMesh() {
  // Skip on mobile. heavy GPU load with no conversion benefit on small screens
  const isMobile = typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
  if (isMobile) return null

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      zIndex: 0,
      pointerEvents: 'none',
    }}>
      <Canvas
        camera={{ position: [0, 0, 8], fov: 60 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        style={{ background: 'transparent' }}
      >
        <Particles />
      </Canvas>
    </div>
  )
}
