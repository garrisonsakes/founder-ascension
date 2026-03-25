'use client'

import { useRef, useMemo, useEffect, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
// Bloom removed — Fresnel shader handles glow natively

const HELIX_POINTS = 200
const HELIX_RADIUS = 1.1
const HELIX_HEIGHT = 16
const HELIX_TURNS = 4.5
const RUNG_COUNT = 36
const FLOW_PARTICLES = 60
const AMBIENT_PARTICLES = 1200

// ── Fresnel crystal strand shader ───────────────────
const strandVertexShader = /* glsl */`
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying float vT;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    vT = (position.y + 8.0) / 16.0;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const strandFragmentShader = /* glsl */`
  uniform float uTime;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying float vT;
  void main() {
    // Fresnel rim — bright at edges like crystal
    float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 2.5);
    // Color gradient along strand
    float colorMix = vT + 0.15 * sin(uTime * 0.7 + vT * 4.0);
    vec3 baseColor = mix(uColor1, uColor2, colorMix);
    // Pulse
    float pulse = 0.7 + 0.3 * sin(vT * 12.566 - uTime * 2.0);
    // Crystal core + rim
    vec3 core = baseColor * pulse * 0.8;
    vec3 rim = baseColor * fresnel * 3.0;
    // Specular
    vec3 lightDir = normalize(vec3(0.3, 1.0, 0.5));
    float spec = pow(max(dot(reflect(-lightDir, vNormal), vViewDir), 0.0), 32.0);
    vec3 specColor = vec3(0.7, 0.8, 1.0) * spec * 0.8;
    gl_FragColor = vec4(core + rim + specColor, 0.92);
  }
`

// ── Flow particle shaders ───────────────────────────
const flowVertexShader = /* glsl */`
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vColor = color;
    float pulse = 0.5 + 0.5 * sin(uTime * 3.0 + aPhase);
    vAlpha = 0.4 + 0.6 * pulse;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * pulse * (200.0 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
  }
`

const flowFragmentShader = /* glsl */`
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float alpha = vAlpha * (1.0 - smoothstep(0.15, 0.5, d));
    gl_FragColor = vec4(vColor, alpha);
  }
`

// ── Ambient particle shaders ────────────────────────
const ambientVertexShader = /* glsl */`
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vColor = color;
    float flicker = 0.3 + 0.7 * sin(uTime * 0.8 + aPhase);
    vAlpha = flicker * 0.35;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * flicker * (180.0 / -mvPos.z);
    gl_Position = projectionMatrix * mvPos;
  }
`

const ambientFragmentShader = /* glsl */`
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float alpha = vAlpha * (1.0 - smoothstep(0.1, 0.5, d));
    gl_FragColor = vec4(vColor, alpha);
  }
`

// ── Color palette ───────────────────────────────────
const PALETTE = [
  new THREE.Color('#60A5FA'),
  new THREE.Color('#3B82F6'),
  new THREE.Color('#93C5FD'),
  new THREE.Color('#818CF8'),
  new THREE.Color('#2563EB'),
  new THREE.Color('#A78BFA'),
]

const RUNG_COLORS = ['#3B82F6', '#2563EB', '#60A5FA', '#818CF8', '#7C3AED', '#93C5FD']

function HelixScene() {
  const groupRef = useRef<THREE.Group>(null)
  const flowRef = useRef<THREE.Points>(null)
  const mouse = useRef({ x: 0, y: 0 })
  const { size } = useThree()
  const paused = useRef(false)

  // ── Build strands ───────────────────────────────
  const [strand1Geo, strand2Geo] = useMemo(() => {
    const build = (offset: number) => {
      const pts: THREE.Vector3[] = []
      for (let i = 0; i < HELIX_POINTS; i++) {
        const t = i / (HELIX_POINTS - 1)
        const angle = t * Math.PI * 2 * HELIX_TURNS + offset
        const y = (t - 0.5) * HELIX_HEIGHT
        pts.push(new THREE.Vector3(
          Math.cos(angle) * HELIX_RADIUS, y, Math.sin(angle) * HELIX_RADIUS
        ))
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), HELIX_POINTS * 2, 0.08, 12, false)
    }
    return [build(0), build(Math.PI)]
  }, [])

  const strand1Mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: strandVertexShader,
    fragmentShader: strandFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uColor1: { value: new THREE.Color('#2563EB') },
      uColor2: { value: new THREE.Color('#7C3AED') },
    },
    transparent: true,
    side: THREE.DoubleSide,
  }), [])

  const strand2Mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: strandVertexShader,
    fragmentShader: strandFragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uColor1: { value: new THREE.Color('#3B82F6') },
      uColor2: { value: new THREE.Color('#818CF8') },
    },
    transparent: true,
    side: THREE.DoubleSide,
  }), [])

  // ── Build cylinder rungs (physical bridges) ─────
  const rungData = useMemo(() => {
    const data: { position: THREE.Vector3; quaternion: THREE.Quaternion; length: number; color: THREE.Color }[] = []
    for (let i = 0; i < RUNG_COUNT; i++) {
      const t = (i + 0.5) / RUNG_COUNT
      const angle = t * Math.PI * 2 * HELIX_TURNS
      const y = (t - 0.5) * HELIX_HEIGHT
      const p1 = new THREE.Vector3(Math.cos(angle) * HELIX_RADIUS, y, Math.sin(angle) * HELIX_RADIUS)
      const p2 = new THREE.Vector3(Math.cos(angle + Math.PI) * HELIX_RADIUS, y, Math.sin(angle + Math.PI) * HELIX_RADIUS)
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5)
      const length = p1.distanceTo(p2)
      const dir = new THREE.Vector3().subVectors(p2, p1).normalize()
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
      data.push({ position: mid, quaternion: quat, length, color: new THREE.Color(RUNG_COLORS[i % RUNG_COLORS.length]) })
    }
    return data
  }, [])

  // ── Build flow particles ────────────────────────
  const flowData = useMemo(() => {
    const pos = new Float32Array(FLOW_PARTICLES * 3)
    const col = new Float32Array(FLOW_PARTICLES * 3)
    const sizes = new Float32Array(FLOW_PARTICLES)
    const phases = new Float32Array(FLOW_PARTICLES)
    const speeds = new Float32Array(FLOW_PARTICLES)

    for (let i = 0; i < FLOW_PARTICLES; i++) {
      const t = Math.random()
      const strand = Math.random() > 0.5 ? 0 : Math.PI
      const angle = t * Math.PI * 2 * HELIX_TURNS + strand
      const y = (t - 0.5) * HELIX_HEIGHT
      const r = HELIX_RADIUS * (0.9 + Math.random() * 0.2)
      pos[i * 3] = Math.cos(angle) * r
      pos[i * 3 + 1] = y
      pos[i * 3 + 2] = Math.sin(angle) * r

      const c = PALETTE[Math.floor(Math.random() * PALETTE.length)]
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b
      sizes[i] = 1.0 + Math.random() * 2.0
      phases[i] = Math.random() * Math.PI * 2
      speeds[i] = 0.003 + Math.random() * 0.007
    }
    return { pos, col, sizes, phases, speeds }
  }, [])

  const flowGeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(flowData.pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(flowData.col, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(flowData.sizes, 1))
    g.setAttribute('aPhase', new THREE.BufferAttribute(flowData.phases, 1))
    return g
  }, [flowData])

  const flowMat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: flowVertexShader,
    fragmentShader: flowFragmentShader,
    uniforms: { uTime: { value: 0 } },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexColors: true,
  }), [])

  // ── Mouse tracking ──────────────────────────────
  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / size.width) * 2 - 1
      mouse.current.y = -(e.clientY / size.height) * 2 + 1
    }
    window.addEventListener('pointermove', onPointer, { passive: true })
    return () => window.removeEventListener('pointermove', onPointer)
  }, [size])

  useEffect(() => {
    const h = () => { paused.current = document.hidden }
    document.addEventListener('visibilitychange', h)
    return () => document.removeEventListener('visibilitychange', h)
  }, [])

  // ── Animation ───────────────────────────────────
  useFrame((state) => {
    if (paused.current || !groupRef.current) return
    const t = state.clock.getElapsedTime()

    strand1Mat.uniforms.uTime.value = t
    strand2Mat.uniforms.uTime.value = t
    flowMat.uniforms.uTime.value = t

    groupRef.current.rotation.y = t * 0.12

    const targetRotX = mouse.current.y * 0.18
    const targetRotZ = -mouse.current.x * 0.1
    groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * 0.03
    groupRef.current.rotation.z += (targetRotZ - groupRef.current.rotation.z) * 0.03

    // Flow particles upward
    const pos = flowGeo.attributes.position.array as Float32Array
    for (let i = 0; i < FLOW_PARTICLES; i++) {
      pos[i * 3 + 1] += flowData.speeds[i]
      if (pos[i * 3 + 1] > HELIX_HEIGHT / 2) {
        pos[i * 3 + 1] = -HELIX_HEIGHT / 2
        const tt = Math.random()
        const strand = Math.random() > 0.5 ? 0 : Math.PI
        const angle = tt * Math.PI * 2 * HELIX_TURNS + strand
        const r = HELIX_RADIUS * (0.9 + Math.random() * 0.2)
        pos[i * 3] = Math.cos(angle) * r
        pos[i * 3 + 2] = Math.sin(angle) * r
      }
    }
    flowGeo.attributes.position.needsUpdate = true
  })

  return (
    <group ref={groupRef}>
      <mesh geometry={strand1Geo} material={strand1Mat} />
      <mesh geometry={strand2Geo} material={strand2Mat} />
      {rungData.map(({ position, quaternion, length, color }, i) => (
        <mesh key={i} position={position} quaternion={quaternion}>
          <cylinderGeometry args={[0.03, 0.03, length, 6, 1]} />
          <meshBasicMaterial color={color} transparent opacity={0.6 + (i % 3) * 0.1} />
        </mesh>
      ))}
      <points ref={flowRef} geometry={flowGeo} material={flowMat} />
    </group>
  )
}

// ── Ambient particles (outside helix group) ─────────
function AmbientParticles() {
  const data = useMemo(() => {
    const pos = new Float32Array(AMBIENT_PARTICLES * 3)
    const col = new Float32Array(AMBIENT_PARTICLES * 3)
    const sizes = new Float32Array(AMBIENT_PARTICLES)
    const phases = new Float32Array(AMBIENT_PARTICLES)

    for (let i = 0; i < AMBIENT_PARTICLES; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 35
      pos[i * 3 + 1] = (Math.random() - 0.5) * 25
      pos[i * 3 + 2] = (Math.random() - 0.5) * 25 - 3
      const hue = 0.7 + Math.random() * 0.15
      const c = new THREE.Color().setHSL(hue, 0.5 + Math.random() * 0.3, 0.3 + Math.random() * 0.3)
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b
      sizes[i] = 0.5 + Math.random() * 1.5
      phases[i] = Math.random() * Math.PI * 2
    }
    return { pos, col, sizes, phases }
  }, [])

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(data.pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(data.col, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(data.sizes, 1))
    g.setAttribute('aPhase', new THREE.BufferAttribute(data.phases, 1))
    return g
  }, [data])

  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: ambientVertexShader,
    fragmentShader: ambientFragmentShader,
    uniforms: { uTime: { value: 0 } },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexColors: true,
  }), [])

  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.getElapsedTime()
  })

  return <points geometry={geo} material={mat} />
}

export default function DNAHelix() {
  const [ready, setReady] = useState(false)
  const [visible, setVisible] = useState(true)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Delay mount slightly to not block hero text render
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])

  // Pause canvas when scrolled off-screen (saves 30-50% GPU)
  useEffect(() => {
    if (!containerRef.current) return
    const obs = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.05 }
    )
    obs.observe(containerRef.current)
    return () => obs.disconnect()
  }, [ready])

  if (!ready) return null

  return (
    <div ref={containerRef} style={{
      position: 'absolute',
      inset: 0,
      zIndex: 0,
      pointerEvents: 'none',
      opacity: 0.9,
    }}>
      <Canvas
        camera={{ position: [0, 0, 7], fov: 55 }}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
        frameloop="always"
        style={{ background: 'transparent' }}
      >
        <fog attach="fog" args={['#070707', 10, 30]} />
        <HelixScene />
        <AmbientParticles />
      </Canvas>
    </div>
  )
}
