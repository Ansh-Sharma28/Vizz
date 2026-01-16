import { useRef, useMemo } from "react"
import { useFrame } from "@react-three/fiber"
import { useAudio } from "../AudioContext"
import * as THREE from "three"

const RINGS = 24
const SEGMENTS = 128
const BASE_RADIUS = 1.05
const LINE_WAVE_STRENGTH = 0.6
const SMOOTHING_FACTOR = 0.15
const SCALE_TRANSITION = 0.08 // Smooth scale lerp factor

export default function AudioMesh() {
  const groupRef = useRef()
  const mesh = useRef()
  
  const smoothedDataRef = useRef(new Float32Array(1024).fill(0))
  const smoothedScale = useRef(1)

  const { analyserRef, dataRef, isPlaying } = useAudio()

  // Radial line rings
  const ringGeometries = useMemo(() => {
    return Array.from({ length: RINGS }, () => {
      const geometry = new THREE.BufferGeometry()
      const positions = new Float32Array(SEGMENTS * 3)
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))
      return geometry
    })
  }, [])

  useFrame(() => {
    if (!mesh.current || !analyserRef.current) return

    if (isPlaying) {
      analyserRef.current.getByteFrequencyData(dataRef.current)

      // Smooth frequency data
      for (let i = 0; i < dataRef.current.length; i++) {
        const target = dataRef.current[i] / 255
        smoothedDataRef.current[i] = THREE.MathUtils.lerp(
          smoothedDataRef.current[i],
          target,
          SMOOTHING_FACTOR
        )
      }

      // Bass pulse
      const bass =
        smoothedDataRef.current.slice(0, 20).reduce((a, b) => a + b, 0) / 20
      const targetScale = 1 + bass * 0.4
      smoothedScale.current = THREE.MathUtils.lerp(
        smoothedScale.current,
        targetScale,
        SCALE_TRANSITION
      )
    } else {
      // Smoothly shrink sphere when paused
      smoothedScale.current = THREE.MathUtils.lerp(smoothedScale.current, 1, SCALE_TRANSITION)
    }

    mesh.current.scale.setScalar(smoothedScale.current)

    // Rotate the whole group
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.002
      groupRef.current.rotation.x += 0.001
    }

    // Update radial rings
    ringGeometries.forEach((geometry, r) => {
      const positions = geometry.attributes.position.array
      const v = r / (RINGS - 1)
      const phi = THREE.MathUtils.lerp(0.12, Math.PI - 0.12, v)

      for (let i = 0; i < SEGMENTS; i++) {
        const theta = (i / SEGMENTS) * Math.PI * 2 + r * 0.04
        const dataIndex = (i + r * 4) % smoothedDataRef.current.length
        const freq = smoothedDataRef.current[dataIndex]
        const exaggeratedFreq = freq * freq * freq * 3.0

        const radius = BASE_RADIUS * smoothedScale.current + exaggeratedFreq * LINE_WAVE_STRENGTH

        positions[i * 3 + 0] = Math.sin(phi) * Math.cos(theta) * radius
        positions[i * 3 + 1] = Math.cos(phi) * radius
        positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius
      }

      geometry.attributes.position.needsUpdate = true
    })
  })

  return (
    <group ref={groupRef}>
      {/* Core Sphere */}
      <mesh ref={mesh}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} metalness={0.2} />
      </mesh>

      {/* Radial waveform rings */}
      {ringGeometries.map((geometry, i) => (
        <lineLoop key={i} geometry={geometry}>
          <lineBasicMaterial
            color="#aaccff"
            transparent
            opacity={0.15 + (i / RINGS) * 0.35}
          />
        </lineLoop>
      ))}
    </group>
  )
}
