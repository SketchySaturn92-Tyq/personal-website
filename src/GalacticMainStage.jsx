import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { ChevronLeft, ChevronRight, Disc, Rocket, RotateCw } from 'lucide-react'
import { createHeroSpacecraft } from './HeroSpacecraft'
import {
  buildFullSolarSystemOrrery,
  buildRealisticPlanetGroup,
  createRealisticStarfield,
  initAllPlanetTexturesOnRenderer,
  onPlanetTextureLoaded,
} from './RealisticCosmos'
import './GalacticMainStage.css'

// ============================================================================
// SERENE SILK CELESTIAL AURORA GATEWAY SHADER (Zero dots, zero concentric rings!)
// Smooth, tranquil ribbons of warm starlight & glacier-cyan aurora mist
// ============================================================================
const PORTAL_VORTEX_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const PORTAL_VORTEX_FRAG = /* glsl */ `
  precision mediump float;
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;

    // Gentle elliptical envelope so edges melt seamlessly into deep space
    float envR = length(p * vec2(0.88, 1.12));
    if (envR > 1.0) discard;
    float edgeFade = pow(smoothstep(1.0, 0.18, envR), 1.5);

    // Slow, silky, non-repetitive aurora curtain undulation (zero stripes or rings!)
    float t = uTime * 0.28;
    float waveA = sin(p.x * 1.65 + t) * 0.18 + cos(p.x * 0.9 - t * 0.7) * 0.1;
    float waveB = cos(p.x * 1.25 - t * 0.85) * 0.22 + sin(p.y * 1.1 + t * 0.5) * 0.08;

    float ribbon1 = exp(-pow((p.y - waveA * 0.85) / 0.34, 2.0));
    float ribbon2 = exp(-pow((p.y + waveB * 0.75) / 0.42, 2.0)) * 0.72;
    float archGlow = exp(-pow(length(p * vec2(0.72, 1.18)) / 0.52, 2.0));
    float warmHeart = exp(-pow(length(p * vec2(0.82, 1.32)) / 0.24, 2.0));

    vec3 deepSapphire = vec3(0.14, 0.42, 0.88);
    vec3 silkCyan = vec3(0.46, 0.86, 0.98);
    vec3 champagne = vec3(0.98, 0.91, 0.76);
    vec3 pureStarlight = vec3(1.0, 0.99, 0.96);

    float silkBlend = clamp(ribbon1 * 0.65 + ribbon2 * 0.45, 0.0, 1.0);
    vec3 col = mix(deepSapphire, silkCyan, silkBlend);
    col = mix(col, champagne, clamp(archGlow * 0.72, 0.0, 1.0));
    col = mix(col, pureStarlight, clamp(warmHeart * 0.95, 0.0, 1.0));

    float alpha = (archGlow * 0.52 + ribbon1 * 0.42 + ribbon2 * 0.28 + warmHeart * 0.68) * edgeFade;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
  }
`

// Calibrated strictly to real NASA equatorial radii (R_vis ~ R_km^0.44) & outer-solar-system AU distances!
// Hierarchy: Supermassive Black Hole (5.8) > Sun (6.8) > Jupiter (4.85) > Saturn (4.15) > Uranus (2.62) > Neptune (2.55) > Earth (2.15) > Venus (1.95) > Mars (1.48) > Mercury (1.15) > Pluto (1.12)
export const GALACTIC_DESTINATIONS = [
  {
    id: 'mars',
    t: 0.16,
    au: 1.52,
    planetKind: 'mars',
    radius: 1.48,
    axialTilt: 0.44,
    offset: [5.2, -0.2, -1.8],
    halo: '#eb7a52',
    accent: '#eb7a52',
  },
  {
    id: 'jupiter',
    t: 0.36,
    au: 5.2,
    planetKind: 'jupiter',
    radius: 4.85,
    axialTilt: 0.055,
    offset: [-8.8, 0.15, -2.5],
    halo: '#e5b976',
    accent: '#e5b976',
  },
  {
    id: 'saturn',
    t: 0.52,
    au: 9.58,
    planetKind: 'saturn',
    radius: 4.15,
    axialTilt: 0.466,
    offset: [9.2, 0.85, -2.5],
    halo: '#f5dfb8',
    accent: '#f5dfb8',
    hasRings: true,
  },
  {
    id: 'pluto',
    t: 0.87,
    au: 39.48,
    planetKind: 'pluto',
    radius: 1.12,
    axialTilt: 0.3,
    offset: [-6.4, 2.35, -2.0],
    halo: '#88c4ff',
    accent: '#88c4ff',
    hasMoon: true,
  },
  {
    id: 'newworld',
    t: 0.985,
    au: 50.0,
    planetKind: 'aurora',
    radius: 5.2,
    offset: [0, 1.25, -4.2],
    halo: '#7dd3fc',
    accent: '#99f6e4',
    isWormhole: true,
    isPortalGateway: true,
  },
]

// Exact real-world outer-solar-system AU interpolation between Saturn (9.58 AU, t=0.52) and Pluto (39.48 AU, t=0.87):
// Uranus (19.19 AU -> 32.1% of span -> t = 0.632), Neptune (30.07 AU -> 68.5% of span -> t = 0.760)
const ASTRONOMICAL_PASSBY_PLANETS = [
  {
    id: 'uranus',
    t: 0.632,
    planetKind: 'uranus',
    radius: 2.62,
    axialTilt: 1.706,
    offset: [-14.5, -2.1, -2.2],
  },
  {
    id: 'neptune',
    t: 0.76,
    planetKind: 'neptune',
    radius: 2.55,
    axialTilt: 0.494,
    offset: [14.8, -1.8, -2.2],
  },
]

// Colossal deep-space Supermassive Black Hole (dwarfs planets, positioned cleanly off the upper-left-mid flank!)
const BLACK_HOLE_EASTER_EGG = {
  id: 'blackhole',
  t: 0.46,
  radius: 5.6,
  offset: [-31.5, 13.2, -26.0],
  accent: '#ffb36b',
}

// ============================================================================
// COLOSSAL EXTERIOR SUPERMASSIVE BLACK HOLE SHADER (Multi-octave razor-sharp filaments!)
// ============================================================================
const MINI_GARGANTUA_FRAG = /* glsl */ `
  precision highp float;
  uniform float uTime;
  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbmFilaments(vec2 p) {
    float sum = 0.0;
    float amp = 0.52;
    for (int i = 0; i < 4; i++) {
      sum += amp * vnoise(p);
      p = p * vec2(2.05, 2.35) + vec2(7.3, 3.1);
      amp *= 0.5;
    }
    return sum;
  }

  void main() {
    // Wide 1.6:1 aspect UV so left & right accretion disk wings fade naturally to 0 well before quad borders!
    vec2 p = (vUv - 0.5) * vec2(2.6, 1.85);
    if (abs(p.x) > 1.28 || abs(p.y) > 0.91) discard;

    // +15.5 deg Gargantua diagonal tilt + Bardeen Kerr D-shape prograde shadow shift
    float ca = 0.963, sa = -0.268;
    vec2 qRaw = vec2(ca * p.x - sa * p.y, sa * p.x + ca * p.y);
    vec2 q = qRaw - vec2(0.026, 0.0);
    float rRaw = max(length(q), 0.0001);
    float cosPsi = q.x / rRaw;
    float dShape = 1.0 + 0.14 * cosPsi + 0.03 * (1.0 - cosPsi * cosPsi);
    float r = rRaw / max(0.72, dShape);

    const float R_SHADOW = 0.22;
    float boxFade = smoothstep(1.28, 0.82, abs(p.x)) * smoothstep(0.91, 0.58, abs(p.y));

    // Multi-order n=1 & n=2 Kerr photon sub-rings + gravitationally lensed Einstein domes
    float photon1 = exp(-pow((r - R_SHADOW * 1.032) / 0.009, 2.0)) * 1.88;
    float photon2 = exp(-pow((r - R_SHADOW * 1.078) / 0.022, 2.0)) * 0.78;
    float lensedArch = exp(-pow((r - R_SHADOW * 1.24) / 0.125, 2.0)) * smoothstep(0.01, 0.16, abs(q.y));
    float archThreads = 0.45 + 0.55 * fbmFilaments(vec2(atan(q.y, q.x) * 5.0 - uTime * 0.65, r * 48.0));

    // Foreshortened foreground relativistic accretion disk with Lense–Thirring spiral shear!
    float diskY = qRaw.y / 0.145;
    float diskR = length(vec2(qRaw.x, diskY));
    float inDiskBand = smoothstep(R_SHADOW * 0.82, R_SHADOW * 1.06, diskR) * pow(clamp((1.05 - diskR) / 0.83, 0.0, 1.0), 1.85);
    float frontCross = clamp(smoothstep(0.04, -0.015, qRaw.y) + smoothstep(R_SHADOW * 1.0, R_SHADOW * 1.035, r), 0.0, 1.0);

    float ang = atan(diskY, qRaw.x);
    float shear = ang * 4.0 - uTime * 1.48 - 7.8 / (diskR + 0.11);
    float fil = fbmFilaments(vec2(shear, diskR * 44.0));
    float dustCarve = pow(fbmFilaments(vec2(shear * 1.8 + 4.2, diskR * 64.0)), 2.4) * 0.62;
    float diskGlow = inDiskBand * (0.32 + 1.32 * fil) * (1.0 - dustCarve) * exp(-pow(qRaw.y / (0.038 + diskR * 0.048), 2.0)) * 2.25;

    float doppler = clamp(1.12 - qRaw.x * 1.28, 0.40, 2.35);

    float shadowMask = smoothstep(R_SHADOW * 0.985, R_SHADOW * 1.015, r);
    float lensedTotal = (photon1 + photon2 + lensedArch * archThreads * 1.08) * shadowMask;
    float fgTotal = diskGlow * frontCross;
    float totalInt = (lensedTotal + fgTotal) * doppler * boxFade;

    vec3 scorchCopper = vec3(0.78, 0.22, 0.02);
    vec3 moltenGold = vec3(1.0, 0.65, 0.18);
    vec3 blueBeamed = vec3(0.88, 0.96, 1.0);
    vec3 hotWhite = mix(vec3(1.0, 0.97, 0.88), blueBeamed, clamp(-qRaw.x * 1.2, 0.0, 0.65));

    vec3 col = mix(scorchCopper, moltenGold, clamp(totalInt * 0.52, 0.0, 1.0));
    col = mix(col, hotWhite, clamp((totalInt - 0.92) * 0.65, 0.0, 1.0));

    float coreBlack = (1.0 - shadowMask) * (1.0 - clamp(fgTotal * 1.15, 0.0, 1.0));
    float plasmaAlpha = clamp(totalInt * 0.92, 0.0, 1.0);
    // Strict zero alpha outside glow & event-horizon core -> ZERO dark border box over background stars!
    float finalAlpha = clamp(max(coreBlack, plasmaAlpha), 0.0, 1.0);
    if (finalAlpha < 0.004) discard;
    vec3 finalCol = col * clamp(plasmaAlpha / max(0.001, finalAlpha), 0.0, 1.0);

    gl_FragColor = vec4(finalCol, finalAlpha);
  }
`

function interpolateHeliocentricAu(t) {
  const stops = [
    [0.0, 1.0],
    [0.16, 1.52],
    [0.36, 5.2],
    [0.52, 9.58],
    [0.632, 19.19],
    [0.76, 30.07],
    [0.87, 39.48],
    [1.0, 50.0],
  ]
  for (let i = 0; i < stops.length - 1; i += 1) {
    const [t0, a0] = stops[i]
    const [t1, a1] = stops[i + 1]
    if (t <= t1) {
      const u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)))
      return a0 + (a1 - a0) * u
    }
  }
  return 50.0
}

export default function GalacticMainStage({
  copy,
  paused = false,
  flightCommand,
  initialProgress = 0,
  onProgressChange,
  onBlackHoleDive,
  onEnterPlanet,
  onStagePrewarmed,
}) {
  const wrapRef = useRef(null)
  const portalBloomRef = useRef(null)
  const blackHoleVeilRef = useRef(null)
  const beaconRefs = useRef([])
  const blackHoleBeaconRef = useRef(null)
  const auReadoutRef = useRef(null)
  const scrubberFillRef = useRef(null)
  const wakeLoopRef = useRef(null)

  const pausedRef = useRef(paused)
  pausedRef.current = paused

  const [orreryMapOpen, setOrreryMapOpen] = useState(false)
  const orreryMapRef = useRef(false)
  orreryMapRef.current = orreryMapOpen
  const orreryBlendRef = useRef(0)

  const [speedGear, setSpeedGear] = useState(1.0)
  const speedGearRef = useRef(1.0)
  speedGearRef.current = speedGear

  const thrustHoldDirRef = useRef(0)
  const barrelRollStartRef = useRef(-999)
  const entryGlideStartRef = useRef(null)
  const hasEnteredSpaceRef = useRef(false)

  const targetProgressRef = useRef(initialProgress)
  const currentProgressRef = useRef(initialProgress)
  const warpingPlanetRef = useRef(null)
  const warpStartTimeRef = useRef(0)

  const cooldownDestIdRef = useRef(null)
  const autopilotDestIdRef = useRef(null)

  const [nearestDestId, setNearestDestId] = useState(null)
  const [atStartGate, setAtStartGate] = useState(initialProgress < 0.06)
  const [warpingTo, setWarpingTo] = useState(null)

  const callbacksRef = useRef({
    onProgressChange,
    onBlackHoleDive,
    onEnterPlanet,
    onStagePrewarmed,
  })
  callbacksRef.current = {
    onProgressChange,
    onBlackHoleDive,
    onEnterPlanet,
    onStagePrewarmed,
  }

  useEffect(() => {
    if (!flightCommand || flightCommand.nonce === 0) return
    warpingPlanetRef.current = null
    setWarpingTo(null)
    if (portalBloomRef.current) portalBloomRef.current.style.opacity = '0'
    if (blackHoleVeilRef.current) blackHoleVeilRef.current.style.opacity = '0'
    cooldownDestIdRef.current = flightCommand.cooldownDestId || null
    if (typeof flightCommand.curT === 'number') {
      currentProgressRef.current = flightCommand.curT
    }
    if (typeof flightCommand.targetT === 'number') {
      targetProgressRef.current = Math.max(0, Math.min(1, flightCommand.targetT))
    }

    if (flightCommand.autopilotDestId && flightCommand.autopilotDestId !== 'origin') {
      const directDest = GALACTIC_DESTINATIONS.find((d) => d.id === flightCommand.autopilotDestId)
      if (directDest) {
        autopilotDestIdRef.current = null
        setOrreryMapOpen(false)
        thrustHoldDirRef.current = 0
        targetProgressRef.current = directDest.t
        warpingPlanetRef.current = directDest
        warpStartTimeRef.current = performance.now()
        setWarpingTo(directDest.id)
        wakeLoopRef.current?.()
        return
      }
    }
    autopilotDestIdRef.current = flightCommand.autopilotDestId || null
    wakeLoopRef.current?.()
  }, [flightCommand])

  useEffect(() => {
    if (!paused) {
      warpingPlanetRef.current = null
      setWarpingTo(null)
      thrustHoldDirRef.current = 0
      if (portalBloomRef.current) portalBloomRef.current.style.opacity = '0'
      if (blackHoleVeilRef.current) blackHoleVeilRef.current.style.opacity = '0'
      if (!hasEnteredSpaceRef.current) {
        hasEnteredSpaceRef.current = true
        if (currentProgressRef.current < 0.04) {
          entryGlideStartRef.current = performance.now()
        }
      }
      wakeLoopRef.current?.()
    }
  }, [paused])

  const flyToProgress = (nextT) => {
    if (warpingPlanetRef.current) return
    autopilotDestIdRef.current = null
    targetProgressRef.current = Math.max(0, Math.min(1, nextT))
  }

  const triggerBarrelRoll = () => {
    barrelRollStartRef.current = performance.now() * 0.001
  }

  const triggerPlanetLanding = (dest) => {
    if (!dest || warpingPlanetRef.current) return
    setOrreryMapOpen(false)
    thrustHoldDirRef.current = 0
    autopilotDestIdRef.current = null
    if (dest.id !== 'blackhole') {
      targetProgressRef.current = dest.t
    }
    if (dest.id === 'blackhole') {
      callbacksRef.current.onBlackHoleDive?.()
    }
    warpingPlanetRef.current = dest
    warpStartTimeRef.current = performance.now()
    setWarpingTo(dest.id)
  }

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return undefined

    let width = window.innerWidth
    let height = window.innerHeight
    const isMobile = width <= 820 || window.matchMedia('(pointer: coarse)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.18 : 1.4)

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      callbacksRef.current.onStagePrewarmed?.()
      return undefined
    }

    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    wrap.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#02040a')
    scene.fog = new THREE.FogExp2('#02040a', 0.0022)

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 820)

    const disposables = []
    const reg = (item) => {
      disposables.push(item)
      return item
    }

    const SUN_WORLD_POS = new THREE.Vector3(24, 7.5, 112)
    const sunDir = SUN_WORLD_POS.clone().normalize()

    scene.add(new THREE.HemisphereLight('#b8d4ff', '#04060c', 0.25))
    const sunLight = new THREE.DirectionalLight('#fff5e2', 3.35)
    sunLight.position.copy(SUN_WORLD_POS)
    scene.add(sunLight)
    const backRim = new THREE.DirectionalLight('#5c96ff', 0.5)
    backRim.position.set(-22, -8, -42)
    scene.add(backRim)

    const starfield = createRealisticStarfield(reg, {
      count: isMobile ? 11500 : 18500,
      zMin: -540,
      zMax: 145,
      spreadX: 430,
      spreadY: 270,
      pixelRatio: dpr,
    })
    scene.add(starfield.points)

    const innerSolarGroup = new THREE.Group()
    scene.add(innerSolarGroup)
    const distantSun = buildRealisticPlanetGroup('sun', 6.8, reg, sunDir, 256)
    distantSun.group.position.copy(SUN_WORLD_POS)
    innerSolarGroup.add(distantSun.group)

    const innerMercury = buildRealisticPlanetGroup('mercury', 1.15, reg, sunDir, 256)
    innerMercury.group.position.set(SUN_WORLD_POS.x - 12, SUN_WORLD_POS.y - 3.2, SUN_WORLD_POS.z - 38)
    innerSolarGroup.add(innerMercury.group)

    const innerVenus = buildRealisticPlanetGroup('venus', 1.95, reg, sunDir, 256)
    innerVenus.group.position.set(SUN_WORLD_POS.x - 19, SUN_WORLD_POS.y - 5.8, SUN_WORLD_POS.z - 72)
    innerSolarGroup.add(innerVenus.group)

    const earthCenterPos = new THREE.Vector3(-4.6, -2.05, 6.2)
    const homeEarth = buildRealisticPlanetGroup('earth', 2.15, reg, sunDir, 512)
    homeEarth.planetMesh.rotation.x = 0.41
    homeEarth.planetMesh.rotation.y = 1.2
    homeEarth.group.position.copy(earthCenterPos)
    scene.add(homeEarth.group)

    const earthMoonPivot = new THREE.Group()
    earthMoonPivot.rotation.z = 0.09
    const moonMaps = buildRealisticPlanetGroup('moon', 0.58, reg, sunDir, 256)
    moonMaps.atmosphereMesh.visible = false
    moonMaps.group.position.set(4.1, 0.42, -0.8)
    earthMoonPivot.add(moonMaps.group)
    homeEarth.group.add(earthMoonPivot)

    const highwayWaypoints = [
      new THREE.Vector3(0, 0, 8),
      new THREE.Vector3(2.8, 0.55, -68),
      new THREE.Vector3(-3.4, -0.45, -148),
      new THREE.Vector3(3.2, 0.85, -228),
      new THREE.Vector3(-2.8, -0.35, -310),
      new THREE.Vector3(0, 0.3, -392),
    ]
    const flightCurve = new THREE.CatmullRomCurve3(highwayWaypoints)

    const ORRERY_STAGE_POS = new THREE.Vector3(0, 96, -160)
    const orreryStageGroup = new THREE.Group()
    orreryStageGroup.position.copy(ORRERY_STAGE_POS)
    orreryStageGroup.visible = false
    scene.add(orreryStageGroup)

    const destMapById = Object.fromEntries(GALACTIC_DESTINATIONS.map((d) => [d.id, d]))
    let fullSolarOrrery = null
    const ensureSolarOrrery = () => {
      if (!fullSolarOrrery) {
        fullSolarOrrery = buildFullSolarSystemOrrery(
          reg,
          renderer.capabilities.getMaxAnisotropy(),
          destMapById,
          scene,
          ORRERY_STAGE_POS,
        )
        orreryStageGroup.add(fullSolarOrrery.group)
      }
      return fullSolarOrrery
    }

    // Restored 3-Parallel-Line Highway + 29 Concentric Astrolabe Tunnel Rings ("一圈一圈的东西和三条线并行")!
    const curveSamples = flightCurve.getPoints(480)
    const mainLineGeo = reg(new THREE.BufferGeometry().setFromPoints(curveSamples))
    const mainLineMat = reg(
      new THREE.LineBasicMaterial({
        color: '#e5c99b',
        transparent: true,
        opacity: 0.56,
      }),
    )
    scene.add(new THREE.Line(mainLineGeo, mainLineMat))

    ;[-1.12, 1.12].forEach((railOffset) => {
      const railPts = curveSamples.map(
        (pt) => new THREE.Vector3(pt.x + railOffset, pt.y - 0.35, pt.z),
      )
      const rGeo = reg(new THREE.BufferGeometry().setFromPoints(railPts))
      const rMat = reg(
        new THREE.LineBasicMaterial({
          color: '#7ab2ff',
          transparent: true,
          opacity: 0.28,
        }),
      )
      scene.add(new THREE.Line(rGeo, rMat))
    })

    const tunnelRingGeo = reg(new THREE.TorusGeometry(3.55, 0.019, 8, 72))
    const tunnelRingMatGold = reg(
      new THREE.MeshBasicMaterial({
        color: '#e5c99b',
        transparent: true,
        opacity: 0.17,
      }),
    )
    const tunnelRingMatBlue = reg(
      new THREE.MeshBasicMaterial({
        color: '#8ab4f8',
        transparent: true,
        opacity: 0.16,
      }),
    )
    for (let i = 0; i <= 28; i += 1) {
      const u = i / 28
      const pt = flightCurve.getPointAt(u)
      const tan = flightCurve.getTangentAt(u)
      const ringMesh = new THREE.Mesh(
        tunnelRingGeo,
        i % 2 === 0 ? tunnelRingMatGold : tunnelRingMatBlue,
      )
      ringMesh.position.copy(pt)
      ringMesh.lookAt(pt.clone().add(tan))
      scene.add(ringMesh)
    }

    const planetObjects = []
    const passbyMeshes = []
    const clickableMeshes = []
    let vortexMat = null

    ASTRONOMICAL_PASSBY_PLANETS.forEach((pb) => {
      const anchor = flightCurve.getPointAt(pb.t)
      const wp = new THREE.Vector3(
        anchor.x + pb.offset[0],
        anchor.y + pb.offset[1],
        anchor.z + pb.offset[2],
      )
      const built = buildRealisticPlanetGroup(pb.planetKind, pb.radius, reg, sunDir, 512)
      built.group.position.copy(wp)
      built.planetMesh.rotation.z = pb.axialTilt
      if (built.ringsMesh && pb.planetKind === 'uranus') {
        built.ringsMesh.rotation.set(1.06, 0.36, -0.4)
      }
      scene.add(built.group)
      passbyMeshes.push(built.planetMesh)
    })

    GALACTIC_DESTINATIONS.forEach((dest) => {
      const routeAnchor = flightCurve.getPointAt(dest.t)
      const worldPos = new THREE.Vector3(
        routeAnchor.x + dest.offset[0],
        routeAnchor.y + dest.offset[1],
        routeAnchor.z + dest.offset[2],
      )

      if (dest.isWormhole) {
        const vortexHolder = new THREE.Group()
        vortexHolder.position.copy(worldPos)

        // Wide, generous invisible click target covering the entire Silk Aurora Gateway
        const hitPlane = new THREE.Mesh(
          reg(new THREE.PlaneGeometry(dest.radius * 4.2, dest.radius * 3.0)),
          reg(
            new THREE.MeshBasicMaterial({
              transparent: true,
              opacity: 0,
              side: THREE.DoubleSide,
              depthWrite: false,
            }),
          ),
        )
        hitPlane.userData.dest = dest
        hitPlane.userData.isPrimaryTarget = true
        vortexHolder.add(hitPlane)
        clickableMeshes.push(hitPlane)

        vortexMat = reg(
          new THREE.ShaderMaterial({
            vertexShader: PORTAL_VORTEX_VERT,
            fragmentShader: PORTAL_VORTEX_FRAG,
            uniforms: { uTime: { value: 0 } },
            transparent: true,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
            depthWrite: false,
          }),
        )
        // Graceful 16:10 horizontal silk aurora proportion (zero dots, zero concentric rings!)
        const vortexDisc = new THREE.Mesh(
          reg(new THREE.PlaneGeometry(dest.radius * 3.7, dest.radius * 2.35)),
          vortexMat,
        )
        vortexHolder.add(vortexDisc)

        scene.add(vortexHolder)
        planetObjects.push({
          dest,
          holder: vortexHolder,
          planetMesh: vortexDisc,
          cloudMesh: null,
          dockRing: null,
          moonPivot: null,
          worldPos,
          isPortalGateway: true,
        })
        return
      }

      const realistic = buildRealisticPlanetGroup(
        dest.planetKind,
        dest.radius,
        reg,
        sunDir,
        512,
      )
      const holder = realistic.group
      holder.position.copy(worldPos)
      if (dest.axialTilt) {
        realistic.planetMesh.rotation.z = dest.axialTilt
      }
      realistic.planetMesh.userData.dest = dest
      realistic.planetMesh.userData.isPrimaryTarget = true
      clickableMeshes.push(realistic.planetMesh)

      if (realistic.ringsMesh) {
        realistic.ringsMesh.userData.dest = dest
        realistic.ringsMesh.userData.isPrimaryTarget = true
        clickableMeshes.push(realistic.ringsMesh)
      }

      // Sized so small distant planets (Pluto, Mars) are easy to click WITHOUT Jupiter/Saturn occluding the central New World portal!
      const hitRadius =
        dest.id === 'pluto'
          ? 3.8
          : dest.id === 'mars'
            ? 3.2
            : dest.radius * 1.25
      const planetHitSphere = new THREE.Mesh(
        reg(new THREE.SphereGeometry(hitRadius, 16, 12)),
        reg(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })),
      )
      planetHitSphere.userData.dest = dest
      holder.add(planetHitSphere)
      clickableMeshes.push(planetHitSphere)

      const dockGeo = reg(new THREE.TorusGeometry(dest.radius * 1.68, 0.016, 10, 96))
      const dockMat = reg(
        new THREE.MeshBasicMaterial({
          color: dest.accent,
          transparent: true,
          opacity: 0.24,
        }),
      )
      const dockRing = new THREE.Mesh(dockGeo, dockMat)
      dockRing.rotation.x = Math.PI * 0.44
      holder.add(dockRing)

      let moonPivot = null
      if (dest.hasMoon) {
        moonPivot = new THREE.Group()
        const charon = buildRealisticPlanetGroup('mercury', dest.radius * 0.48, reg, sunDir, 256)
        charon.atmosphereMesh.visible = false
        charon.group.position.set(dest.radius * 2.45, dest.radius * 0.28, 0)
        moonPivot.add(charon.group)
        holder.add(moonPivot)
      }

      scene.add(holder)
      planetObjects.push({
        dest,
        holder,
        planetMesh: realistic.planetMesh,
        cloudMesh: realistic.cloudMesh,
        dockRing,
        moonPivot,
        worldPos,
      })
    })

    // CORNER BLACK HOLE EASTER EGG (Shifted slightly right + miniature relativistic Gargantua shader!)
    const bhAnchor = flightCurve.getPointAt(BLACK_HOLE_EASTER_EGG.t)
    const bhWorldPos = new THREE.Vector3(
      bhAnchor.x + BLACK_HOLE_EASTER_EGG.offset[0],
      bhAnchor.y + BLACK_HOLE_EASTER_EGG.offset[1],
      bhAnchor.z + BLACK_HOLE_EASTER_EGG.offset[2],
    )
    const bhHolder = new THREE.Group()
    bhHolder.position.copy(bhWorldPos)
    scene.add(bhHolder)

    const miniGargantuaMat = reg(
      new THREE.ShaderMaterial({
        vertexShader: PORTAL_VORTEX_VERT,
        fragmentShader: MINI_GARGANTUA_FRAG,
        uniforms: { uTime: { value: 0 } },
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    )
    const bhBillboard = new THREE.Mesh(
      reg(
        new THREE.PlaneGeometry(
          BLACK_HOLE_EASTER_EGG.radius * 9.8,
          BLACK_HOLE_EASTER_EGG.radius * 7.0,
        ),
      ),
      miniGargantuaMat,
    )
    bhBillboard.userData.dest = BLACK_HOLE_EASTER_EGG
    bhBillboard.userData.isPrimaryTarget = true
    bhHolder.add(bhBillboard)

    const bhHitMesh = new THREE.Mesh(
      reg(new THREE.SphereGeometry(BLACK_HOLE_EASTER_EGG.radius * 2.4, 16, 12)),
      reg(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })),
    )
    bhHitMesh.userData.dest = BLACK_HOLE_EASTER_EGG
    bhHolder.add(bhHitMesh)
    clickableMeshes.push(bhBillboard, bhHitMesh)

    planetObjects.push({
      dest: BLACK_HOLE_EASTER_EGG,
      holder: bhHolder,
      planetMesh: bhBillboard,
      cloudMesh: null,
      dockRing: null,
      moonPivot: null,
      worldPos: bhWorldPos,
      isBlackHole: true,
    })

    // STAR TREK WARP-SPEED HYPERSPACE STREAK TUNNEL (Active ONLY when warping into New World!)
    const WARP_LINE_COUNT = 320
    const warpSeeds = []
    const warpPosArr = new Float32Array(WARP_LINE_COUNT * 6)
    const warpColArr = new Float32Array(WARP_LINE_COUNT * 6)
    const warpPalette = [
      new THREE.Color('#dbeafe'),
      new THREE.Color('#7dd3fc'),
      new THREE.Color('#38bdf8'),
      new THREE.Color('#fde68a'),
      new THREE.Color('#ffffff'),
    ]
    for (let i = 0; i < WARP_LINE_COUNT; i += 1) {
      const ang = Math.random() * Math.PI * 2
      const rad = 0.85 + Math.pow(Math.random(), 0.65) * 14.5
      const zSeed = Math.random()
      const speed = 0.75 + Math.random() * 0.95
      warpSeeds.push({ x: Math.cos(ang) * rad, y: Math.sin(ang) * rad, zSeed, speed })
      const c = warpPalette[i % warpPalette.length]
      const base = i * 6
      // Head vertex (bright) -> Tail vertex (dimmer blue-cyan)
      warpColArr[base] = c.r
      warpColArr[base + 1] = c.g
      warpColArr[base + 2] = c.b
      warpColArr[base + 3] = c.r * 0.18
      warpColArr[base + 4] = c.g * 0.32
      warpColArr[base + 5] = c.b * 0.65
    }
    const warpGeo = reg(new THREE.BufferGeometry())
    warpGeo.setAttribute('position', new THREE.BufferAttribute(warpPosArr, 3))
    warpGeo.setAttribute('color', new THREE.BufferAttribute(warpColArr, 3))
    const warpMat = reg(
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    const warpLines = new THREE.LineSegments(warpGeo, warpMat)
    warpLines.visible = false
    warpLines.frustumCulled = false
    scene.add(warpLines)

    const starship = createHeroSpacecraft(disposables)
    starship.group.scale.setScalar(0.58)
    scene.add(starship.group)

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()

    let isDragging = false
    let downX = 0
    let downY = 0
    let dragStartX = 0
    let dragStartY = 0
    let dragMoved = false

    const pickBestHit = (hits) => {
      if (!hits || hits.length === 0) return null
      const primary = hits.find((h) => h.object?.userData?.isPrimaryTarget)
      return primary || hits[0]
    }

    const onPointerDown = (e) => {
      if (pausedRef.current || e.target.closest('button, a, input')) return
      isDragging = true
      dragMoved = false
      downX = e.clientX
      downY = e.clientY
      dragStartX = e.clientX
      dragStartY = e.clientY
    }

    const onPointerMove = (e) => {
      if (pausedRef.current) return
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1

      if (isDragging && !warpingPlanetRef.current && !orreryMapRef.current) {
        const dx = e.clientX - dragStartX
        const dy = e.clientY - dragStartY
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 10) dragMoved = true
        if (dragMoved) {
          autopilotDestIdRef.current = null
          const gear = speedGearRef.current
          targetProgressRef.current = Math.max(
            0,
            Math.min(1, targetProgressRef.current + (-dy * 0.00075 + dx * 0.0004) * gear),
          )
        }
        dragStartX = e.clientX
        dragStartY = e.clientY
      } else {
        raycaster.setFromCamera(pointer, camera)
        const targets =
          orreryMapRef.current && fullSolarOrrery ? fullSolarOrrery.clickableMeshes : clickableMeshes
        const hits = raycaster.intersectObjects(targets, false)
        renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab'
      }
    }

    const onPointerUp = (e) => {
      if (!isDragging) return
      isDragging = false
      if (!pausedRef.current && !dragMoved && !warpingPlanetRef.current) {
        const rect = renderer.domElement.getBoundingClientRect()
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
        raycaster.setFromCamera(pointer, camera)
        const targets =
          orreryMapRef.current && fullSolarOrrery ? fullSolarOrrery.clickableMeshes : clickableMeshes
        const chosen = pickBestHit(raycaster.intersectObjects(targets, false))
        if (chosen?.object?.userData?.dest) {
          triggerPlanetLanding(chosen.object.userData.dest)
        }
      }
    }

    const isMacOS =
      typeof navigator !== 'undefined' &&
      (/Mac/i.test(navigator.userAgentData?.platform || '') ||
        /Mac|Macintosh/i.test(navigator.platform || navigator.userAgent || ''))
    let macTrackpadMode = isMacOS

    const onWheel = (e) => {
      if (pausedRef.current || warpingPlanetRef.current) return
      e.preventDefault()
      if (orreryMapRef.current) {
        setOrreryMapOpen(false)
      }
      autopilotDestIdRef.current = null

      if (isMacOS) {
        const hasWheelDelta = typeof e.wheelDeltaY === 'number' && e.wheelDeltaY !== 0
        const isDiscreteMouseTick =
          e.deltaMode !== 0 ||
          (e.deltaX === 0 &&
            hasWheelDelta &&
            Math.abs(e.wheelDeltaY) >= 120 &&
            Math.abs(e.wheelDeltaY) % 120 === 0 &&
            Math.abs(e.deltaY) >= 50)
        const isTrackpadSample =
          e.deltaMode === 0 &&
          (Math.abs(e.deltaX) > 0 ||
            !Number.isInteger(e.deltaY) ||
            (Math.abs(e.deltaY) > 0 && Math.abs(e.deltaY) < 50) ||
            (hasWheelDelta && Math.abs(e.wheelDeltaY) % 120 !== 0))

        if (isTrackpadSample) {
          macTrackpadMode = true
        } else if (isDiscreteMouseTick) {
          macTrackpadMode = false
        }
      }

      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      const gear = speedGearRef.current
      // Windows / discrete mouse wheel: keep original (-delta) direction strictly untouched.
      // macOS trackpad (Natural Scrolling): invert to (+delta) so pushing two fingers forward flies forward.
      const directionSign = isMacOS && macTrackpadMode ? 1 : -1
      targetProgressRef.current = Math.max(
        0,
        Math.min(1, targetProgressRef.current + directionSign * delta * 0.00026 * gear),
      )
    }

    const onKeyDown = (e) => {
      if (pausedRef.current || warpingPlanetRef.current) return
      const gear = speedGearRef.current
      if (e.key === 'Escape' && orreryMapRef.current) {
        setOrreryMapOpen(false)
        return
      }
      if (e.key === 'm' || e.key === 'M') {
        setOrreryMapOpen((prev) => !prev)
      } else if (e.key === 'r' || e.key === 'R') {
        triggerBarrelRoll()
      } else if (
        e.key === 'ArrowUp' ||
        e.key === 'ArrowRight' ||
        e.key === 'w' ||
        e.key === 'W'
      ) {
        setOrreryMapOpen(false)
        autopilotDestIdRef.current = null
        targetProgressRef.current = Math.min(1, targetProgressRef.current + 0.04 * gear)
      } else if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowLeft' ||
        e.key === 's' ||
        e.key === 'S'
      ) {
        setOrreryMapOpen(false)
        autopilotDestIdRef.current = null
        targetProgressRef.current = Math.max(0, targetProgressRef.current - 0.04 * gear)
      }
    }

    const domEl = renderer.domElement
    domEl.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    domEl.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKeyDown)

    const handleResize = () => {
      width = window.innerWidth
      height = window.innerHeight
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      if (pausedRef.current) {
        renderer.render(scene, camera)
      }
    }
    window.addEventListener('resize', handleResize)

    let lastNearest = null
    let lastAtGate = initialProgress < 0.06
    let rafId = 0
    let running = false
    const projVec = new THREE.Vector3()
    const chaseCamPos = new THREE.Vector3()
    const chaseLookPos = new THREE.Vector3()
    const orreryCamPos = new THREE.Vector3()
    const orreryLookPos = new THREE.Vector3()

    const renderStep = (now) => {
      const timeSec = now * 0.001
      starfield.material.uniforms.uTime.value = timeSec
      if (vortexMat) vortexMat.uniforms.uTime.value = timeSec

      if (thrustHoldDirRef.current !== 0 && !warpingPlanetRef.current && !orreryMapRef.current) {
        autopilotDestIdRef.current = null
        targetProgressRef.current = Math.max(
          0,
          Math.min(
            1,
            targetProgressRef.current + thrustHoldDirRef.current * 0.0026 * speedGearRef.current,
          ),
        )
      }

      const diff = targetProgressRef.current - currentProgressRef.current
      currentProgressRef.current += diff * 0.044
      const curT = Math.max(0, Math.min(0.998, currentProgressRef.current))
      callbacksRef.current.onProgressChange?.(curT)

      if (auReadoutRef.current) {
        const helioAu = interpolateHeliocentricAu(curT)
        auReadoutRef.current.textContent = `${helioAu.toFixed(2)} AU`
      }
      if (scrubberFillRef.current) {
        scrubberFillRef.current.style.transform = `scaleX(${curT.toFixed(3)})`
      }

      const targetOrrery = orreryMapRef.current && !warpingPlanetRef.current ? 1 : 0
      orreryBlendRef.current += (targetOrrery - orreryBlendRef.current) * 0.125
      if (Math.abs(targetOrrery - orreryBlendRef.current) < 0.002) {
        orreryBlendRef.current = targetOrrery
      }
      const mapBlend = orreryBlendRef.current

      // Hide & skip updating the 10-planet Orrery immediately once camera glides away -> zero exit lag!
      orreryStageGroup.visible = mapBlend > 0.04
      if (orreryStageGroup.visible && (orreryMapRef.current || mapBlend > 0.12)) {
        ensureSolarOrrery().update(timeSec, mapBlend)
      } else if (fullSolarOrrery && fullSolarOrrery.solarLight.intensity !== 0) {
        fullSolarOrrery.solarLight.intensity = 0
      }

      if (cooldownDestIdRef.current && cooldownDestIdRef.current !== 'blackhole') {
        const cdDest = GALACTIC_DESTINATIONS.find((d) => d.id === cooldownDestIdRef.current)
        if (!cdDest || Math.abs(curT - cdDest.t) > 0.042) {
          cooldownDestIdRef.current = null
        }
      }
      if (autopilotDestIdRef.current === 'origin' && curT < 0.02) {
        autopilotDestIdRef.current = null
      }

      // Side planets NEVER auto-enter on scroll (click-only!), while flying right into the final 50 AU New World Portal seamlessly enters New World!
      if (!warpingPlanetRef.current && !orreryMapRef.current && mapBlend < 0.05) {
        const portalDest = GALACTIC_DESTINATIONS[GALACTIC_DESTINATIONS.length - 1]
        if (
          portalDest?.isWormhole &&
          cooldownDestIdRef.current !== portalDest.id &&
          curT >= 0.968 &&
          targetProgressRef.current >= 0.975 &&
          diff > 0.0002
        ) {
          triggerPlanetLanding(portalDest)
        } else if (autopilotDestIdRef.current) {
          for (let i = 0; i < GALACTIC_DESTINATIONS.length; i += 1) {
            const dest = GALACTIC_DESTINATIONS[i]
            if (autopilotDestIdRef.current === dest.id && Math.abs(curT - dest.t) < 0.024) {
              triggerPlanetLanding(dest)
              break
            }
          }
        }
      }

      if (portalBloomRef.current) {
        let bloom = 0
        if (warpingPlanetRef.current?.isWormhole) {
          const wp = Math.min(1, (now - warpStartTimeRef.current) / 1480)
          // Flash builds cleanly ONLY at the climax of the Star Trek warp jump (last 28%)!
          bloom = THREE.MathUtils.smoothstep(wp, 0.7, 1.0)
        }
        portalBloomRef.current.style.opacity = String(bloom)
      }

      if (blackHoleVeilRef.current) {
        const bhFade =
          warpingPlanetRef.current?.id === 'blackhole'
            ? Math.pow(Math.min(1, (now - warpStartTimeRef.current) / 920), 1.6)
            : 0
        blackHoleVeilRef.current.style.opacity = String(bhFade)
      }

      const nowAtGate = curT < 0.06
      if (nowAtGate !== lastAtGate) {
        lastAtGate = nowAtGate
        setAtStartGate(nowAtGate)
      }

      let foundNear = null
      let bestDist = 0.065
      GALACTIC_DESTINATIONS.forEach((d) => {
        const dist = Math.abs(d.t - curT)
        if (dist < bestDist) {
          bestDist = dist
          foundNear = d.id
        }
      })
      if (foundNear !== lastNearest) {
        lastNearest = foundNear
        setNearestDestId(foundNear)
      }

      homeEarth.planetMesh.rotation.y = 1.2 + timeSec * 0.08
      if (homeEarth.cloudMesh) homeEarth.cloudMesh.rotation.y = 1.2 + timeSec * 0.11
      earthMoonPivot.rotation.y = timeSec * 0.28
      passbyMeshes.forEach((m, i) => {
        m.rotation.y = timeSec * (0.11 + i * 0.03)
      })
      miniGargantuaMat.uniforms.uTime.value = timeSec
      bhBillboard.lookAt(camera.position)

      const shipT = Math.min(0.998, curT + 0.012)
      const shipPt = flightCurve.getPointAt(shipT)
      const aheadPt = flightCurve.getPointAt(Math.min(0.999, shipT + 0.014))

      const hoverY = Math.sin(timeSec * 2.4) * 0.08
      const hoverX = Math.cos(timeSec * 1.7) * 0.05
      const shipPosX = shipPt.x + hoverX
      const shipPosY = shipPt.y + hoverY
      const shipPosZ = shipPt.z
      starship.group.scale.setScalar(0.58)
      starship.group.position.set(shipPosX, shipPosY, shipPosZ)
      starship.group.lookAt(
        2 * shipPosX - aheadPt.x,
        2 * shipPosY - aheadPt.y,
        2 * shipPosZ - aheadPt.z,
      )

      const rollElapsed = timeSec - barrelRollStartRef.current
      const barrelRollAngle =
        rollElapsed >= 0 && rollElapsed < 0.95
          ? Math.PI * 2 * (1 - Math.pow(1 - rollElapsed / 0.95, 3))
          : 0

      const speedMag = Math.min(1, Math.abs(diff) * 14)
      const curveTurn = (aheadPt.x - shipPt.x) * -0.36
      // Silky entry glide-in momentum catching the solar-system dive (1.75s easeOutQuint)
      let entryRem = 0
      if (entryGlideStartRef.current !== null) {
        const eProg = Math.min(1, Math.max(0, (now - entryGlideStartRef.current) / 1750))
        entryRem = Math.pow(1 - eProg, 4)
        if (eProg >= 1) entryGlideStartRef.current = null
      }
      starship.group.position.z -= entryRem * 1.4
      starship.group.position.y -= entryRem * 0.22
      starship.group.rotateZ(curveTurn + Math.sin(timeSec * 1.5) * 0.04 + barrelRollAngle)
      starship.group.rotateX(entryRem * 0.14)
      starship.setThrottle((0.42 + speedMag * 1.1 + entryRem * 0.92) * speedGearRef.current, timeSec)

      if (warpingPlanetRef.current) {
        const wDest = warpingPlanetRef.current
        const pObj = planetObjects.find((p) => p.dest.id === wDest.id)
        const warpDur = wDest.id === 'blackhole' ? 960 : wDest.isWormhole ? 1480 : 820
        const wProg = Math.min(1, (now - warpStartTimeRef.current) / warpDur)
        const easeW = wProg < 0.5 ? 4 * wProg * wProg * wProg : 1 - Math.pow(-2 * wProg + 2, 3) / 2

        const camStart = flightCurve.getPointAt(Math.max(0, curT - 0.014))
        camStart.y += 1.55
        camStart.z += 5.2

        if (pObj) {
          if (wDest.id === 'blackhole') {
            warpLines.visible = false
            const diveArcX = THREE.MathUtils.lerp(shipPosX, pObj.worldPos.x, easeW)
            const diveArcY =
              THREE.MathUtils.lerp(shipPosY, pObj.worldPos.y, easeW) +
              Math.sin(wProg * Math.PI) * 1.8
            const diveArcZ = THREE.MathUtils.lerp(shipPosZ, pObj.worldPos.z, easeW)
            starship.group.position.set(diveArcX, diveArcY, diveArcZ)
            starship.group.lookAt(
              2 * diveArcX - pObj.worldPos.x,
              2 * diveArcY - pObj.worldPos.y,
              2 * diveArcZ - pObj.worldPos.z,
            )
            starship.group.rotateZ(-easeW * 1.2)
            const shrinkIntoSingularity = Math.max(0.02, 1 - Math.pow(wProg, 2.2))
            starship.group.scale.setScalar(0.58 * shrinkIntoSingularity)
            starship.setThrottle(1.6 * shrinkIntoSingularity, timeSec)

            const targetCam = pObj.worldPos.clone().add(new THREE.Vector3(2.2, 0.8, 7.5))
            camera.position.lerpVectors(camStart, targetCam, easeW)
            camera.lookAt(
              THREE.MathUtils.lerp(shipPt.x, pObj.worldPos.x, easeW),
              THREE.MathUtils.lerp(shipPt.y, pObj.worldPos.y, easeW),
              THREE.MathUtils.lerp(shipPt.z - 6, pObj.worldPos.z, easeW),
            )
          } else if (wDest.isWormhole) {
            // STAR TREK WARP-SPEED JUMP: coil (0..0.24) -> hyperspace star-streak tunnel & FOV stretch (0.24..1.0)!
            const coil = THREE.MathUtils.smoothstep(wProg, 0.0, 0.26)
            const engage = Math.pow(THREE.MathUtils.smoothstep(wProg, 0.22, 1.0), 2.1)
            const targetFov = THREE.MathUtils.lerp(44 - coil * 4.5, 76, THREE.MathUtils.smoothstep(wProg, 0.24, 0.96))
            if (Math.abs(camera.fov - targetFov) > 0.05) {
              camera.fov = targetFov
              camera.updateProjectionMatrix()
            }

            const alignX = THREE.MathUtils.lerp(shipPosX, pObj.worldPos.x, coil)
            const alignY = THREE.MathUtils.lerp(shipPosY, pObj.worldPos.y - 0.25, coil)
            const surgeZ = THREE.MathUtils.lerp(shipPosZ, pObj.worldPos.z - 42.0, engage)
            starship.group.position.set(alignX, alignY, surgeZ)
            starship.group.lookAt(alignX, alignY, surgeZ + 10)
            // Subtle Star Trek warp-field axial stretch on SS-92!
            starship.group.scale.set(0.58, 0.58, 0.58 * (1 + engage * 1.45))
            starship.setThrottle(1.4 + coil * 1.1 + engage * 1.5, timeSec)

            const camZ = THREE.MathUtils.lerp(camStart.z, pObj.worldPos.z + 6.5 - engage * 22.0, coil * 0.35 + engage * 0.65)
            camera.position.set(
              THREE.MathUtils.lerp(camStart.x, pObj.worldPos.x, coil),
              THREE.MathUtils.lerp(camStart.y, pObj.worldPos.y + 0.55, coil),
              camZ,
            )
            camera.lookAt(pObj.worldPos.x, pObj.worldPos.y, pObj.worldPos.z - 35)

            // Update 320 radial Star Trek warp star-streaks rushing past the camera!
            warpLines.visible = wProg > 0.14
            warpLines.position.copy(camera.position)
            const streakIntensity = THREE.MathUtils.smoothstep(wProg, 0.14, 0.45)
            warpMat.opacity = streakIntensity * 0.95
            const streakLen = 1.2 + streakIntensity * 26.0 + engage * 24.0
            const posAttr = warpGeo.attributes.position
            for (let i = 0; i < WARP_LINE_COUNT; i += 1) {
              const s = warpSeeds[i]
              const travel = ((s.zSeed + wProg * s.speed * 3.8) % 1)
              const zHead = -78.0 + travel * 86.0
              const zTail = zHead - streakLen * s.speed
              const base = i * 6
              warpPosArr[base] = s.x
              warpPosArr[base + 1] = s.y
              warpPosArr[base + 2] = zHead
              warpPosArr[base + 3] = s.x
              warpPosArr[base + 4] = s.y
              warpPosArr[base + 5] = zTail
            }
            posAttr.needsUpdate = true
          } else {
            warpLines.visible = false
            starship.group.position.set(
              THREE.MathUtils.lerp(shipPosX, pObj.worldPos.x * 0.72, easeW),
              THREE.MathUtils.lerp(shipPosY, pObj.worldPos.y + wDest.radius * 0.15, easeW),
              THREE.MathUtils.lerp(shipPosZ, pObj.worldPos.z + wDest.radius * 1.25, easeW),
            )
            const targetCam = pObj.worldPos
              .clone()
              .add(new THREE.Vector3(0, wDest.radius * 0.32, wDest.radius * 2.15))
            camera.position.lerpVectors(camStart, targetCam, easeW)
            camera.lookAt(
              THREE.MathUtils.lerp(shipPt.x, pObj.worldPos.x, easeW),
              THREE.MathUtils.lerp(shipPt.y, pObj.worldPos.y, easeW),
              THREE.MathUtils.lerp(shipPt.z - 6, pObj.worldPos.z, easeW),
            )
          }
        }

        if (wProg >= 1) {
          warpLines.visible = false
          if (Math.abs(camera.fov - 44) > 0.05) {
            camera.fov = 44
            camera.updateProjectionMatrix()
          }
          const finishedDest = warpingPlanetRef.current
          warpingPlanetRef.current = null
          setWarpingTo(null)
          const arrivedT = finishedDest.id === 'blackhole' ? curT : finishedDest.t
          currentProgressRef.current = arrivedT
          targetProgressRef.current = arrivedT
          callbacksRef.current.onEnterPlanet?.(finishedDest.id, arrivedT)
        }
      } else {
        if (warpLines.visible) warpLines.visible = false
        const desiredFov = 44 + entryRem * 14.0
        if (Math.abs(camera.fov - desiredFov) > 0.04) {
          camera.fov = desiredFov
          camera.updateProjectionMatrix()
        }
        const camBackPt = flightCurve.getPointAt(Math.max(0, curT - 0.012))
        chaseCamPos.set(
          camBackPt.x * 0.82,
          camBackPt.y + 1.58 + entryRem * 2.1 + Math.sin(timeSec * 0.8) * 0.08,
          camBackPt.z + 5.4 + entryRem * 2.4,
        )
        chaseLookPos.set(
          shipPt.x * 0.88,
          shipPt.y + 0.22 - entryRem * 0.18,
          shipPt.z - 12 - entryRem * 4.0,
        )

        const aspectScale = width < 900 ? 1.26 : 1.0
        orreryCamPos.set(
          ORRERY_STAGE_POS.x,
          ORRERY_STAGE_POS.y + 56 * aspectScale,
          ORRERY_STAGE_POS.z + 24 * aspectScale,
        )
        orreryLookPos.set(ORRERY_STAGE_POS.x, ORRERY_STAGE_POS.y, ORRERY_STAGE_POS.z - 1.5)

        camera.position.lerpVectors(chaseCamPos, orreryCamPos, mapBlend)
        camera.lookAt(
          THREE.MathUtils.lerp(chaseLookPos.x, orreryLookPos.x, mapBlend),
          THREE.MathUtils.lerp(chaseLookPos.y, orreryLookPos.y, mapBlend),
          THREE.MathUtils.lerp(chaseLookPos.z, orreryLookPos.z, mapBlend),
        )
      }

      const placedBeacons = []
      planetObjects.forEach((p, idx) => {
        if (!p.isBlackHole) {
          if (!p.isPortalGateway) {
            p.planetMesh.rotation.y = timeSec * (0.1 + idx * 0.016)
          }
          if (p.cloudMesh) p.cloudMesh.rotation.y = timeSec * 0.14
          if (p.dockRing) p.dockRing.rotation.z = timeSec * 0.28
          if (p.moonPivot) p.moonPivot.rotation.y = timeSec * 0.38 + idx
        }

        const beaconEl = p.isBlackHole ? blackHoleBeaconRef.current : beaconRefs.current[idx]
        if (!beaconEl) return

        if (mapBlend > 0.35) {
          beaconEl.style.opacity = '0'
          beaconEl.style.pointerEvents = 'none'
          return
        }

        projVec.copy(p.worldPos)
        projVec.y += p.dest.radius * (p.isBlackHole ? 1.05 : p.isPortalGateway ? 1.18 : 1.48)
        projVec.project(camera)

        const distCam = camera.position.distanceTo(p.worldPos)
        const maxDist = 445
        const inFront =
          projVec.z < 1 && projVec.z > -1 && distCam < maxDist && !warpingPlanetRef.current

        if (!inFront) {
          beaconEl.style.opacity = '0'
          beaconEl.style.pointerEvents = 'none'
        } else {
          const sx = THREE.MathUtils.clamp((projVec.x * 0.5 + 0.5) * width, 76, width - 76)
          let sy = THREE.MathUtils.clamp((-projVec.y * 0.5 + 0.5) * height, 92, height - 92)
          const nearFactor = THREE.MathUtils.clamp(1 - (distCam - 45) / 380, 0, 1)
          const baseAlpha = p.isBlackHole
            ? 0.5 + nearFactor * 0.34
            : 0.68 + nearFactor * 0.28
          const distFade = baseAlpha * (1 - mapBlend)
          const distScale = THREE.MathUtils.lerp(0.8, 1.0, nearFactor)

          // Prevent distant entrance pills from overlapping near the horizon
          for (let k = 0; k < placedBeacons.length; k += 1) {
            const pb = placedBeacons[k]
            if (Math.abs(sx - pb.sx) < 92 && Math.abs(sy - pb.sy) < 25) {
              sy = pb.sy - 27
            }
          }
          placedBeacons.push({ sx, sy })

          beaconEl.style.opacity = String(distFade.toFixed(3))
          beaconEl.style.pointerEvents = distFade > 0.12 ? 'auto' : 'none'
          beaconEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%) scale(${distScale.toFixed(3)})`
        }
      })

      renderer.render(scene, camera)
    }

    const animate = (now) => {
      if (pausedRef.current) {
        running = false
        rafId = 0
        return
      }
      renderStep(now)
      if (!pausedRef.current) {
        rafId = window.requestAnimationFrame(animate)
      } else {
        running = false
        rafId = 0
      }
    }

    wakeLoopRef.current = () => {
      if (!running && !pausedRef.current) {
        running = true
        renderStep(performance.now())
        rafId = window.requestAnimationFrame(animate)
      }
    }

    const unsubTex = onPlanetTextureLoaded(() => {
      initAllPlanetTexturesOnRenderer(renderer)
      if (!pausedRef.current) {
        wakeLoopRef.current?.()
        renderer.render(scene, camera)
      } else {
        renderer.render(scene, camera)
      }
    })

    // 着色器编译与全星体 2K 贴图显存上传全部放在纯黑预载阶段完成（显式 initTexture + 双视角光栅预热），
    // 确保无论手机端还是桌面端，进入太空与漫游全程 0 着色器重编译、0 贴图上传卡顿！
    initAllPlanetTexturesOnRenderer(renderer)
    const orrery = ensureSolarOrrery()
    orrery.update(0, 1)
    const savedCulled = []
    scene.traverse((obj) => {
      if (obj.isMesh || obj.isPoints || obj.isLine) {
        savedCulled.push([obj, obj.frustumCulled])
        obj.frustumCulled = false
      }
    })
    orreryStageGroup.visible = true
    warpLines.visible = true
    warpMat.opacity = 0.05

    let disposed = false
    let stagePrewarmDone = false
    const finishStagePrewarm = () => {
      if (disposed || stagePrewarmDone) return
      stagePrewarmDone = true
      window.clearTimeout(stagePrewarmGuard)
      try {
        initAllPlanetTexturesOnRenderer(renderer)
        // Pass 1: Hardware raster of Planar Orrery + warp lines
        orreryStageGroup.visible = true
        warpLines.visible = true
        warpMat.opacity = 0.05
        camera.position.set(ORRERY_STAGE_POS.x, ORRERY_STAGE_POS.y + 56, ORRERY_STAGE_POS.z + 24)
        camera.lookAt(ORRERY_STAGE_POS.x, ORRERY_STAGE_POS.y, ORRERY_STAGE_POS.z - 1.5)
        renderer.render(scene, camera)
      } catch {
        // ignore prewarm render error
      }
      savedCulled.forEach(([obj, wasCulled]) => {
        obj.frustumCulled = wasCulled
      })
      warpMat.opacity = 0
      warpLines.visible = false
      orreryStageGroup.visible = false
      orrery.update(0, 0)
      // Pass 2: Render crisp initial outer-space departure frame (curT = 0) onto canvas
      renderStep(performance.now())
      callbacksRef.current.onStagePrewarmed?.()
    }

    const stagePrewarmGuard = window.setTimeout(() => {
      if (!disposed && !stagePrewarmDone) {
        try {
          renderer.compile(scene, camera)
        } catch {
          // ignore
        }
        finishStagePrewarm()
      }
    }, 1500)

    if (typeof renderer.compileAsync === 'function') {
      renderer
        .compileAsync(scene, camera)
        .then(finishStagePrewarm)
        .catch(finishStagePrewarm)
    } else {
      try {
        renderer.compile(scene, camera)
      } catch {
        // 某些驱动不支持预编译，忽略即可
      }
      finishStagePrewarm()
    }

    if (!pausedRef.current) {
      running = true
      rafId = window.requestAnimationFrame(animate)
    }

    return () => {
      disposed = true
      unsubTex()
      wakeLoopRef.current = null
      window.cancelAnimationFrame(rafId)
      domEl.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      domEl.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', handleResize)
      disposables.forEach((d) => {
        if (!d?.userData?.shared) d?.dispose?.()
      })
      renderer.dispose()
      if (domEl.parentNode === wrap) {
        wrap.removeChild(domEl)
      }
    }
  }, [])

  const handleScrubberPointer = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)))
    setOrreryMapOpen(false)
    flyToProgress(frac)
  }

  return (
    <div
      className={`galactic-stage${warpingTo ? ' is-warping' : ''}`}
      aria-hidden={paused}
      style={{ pointerEvents: paused ? 'none' : 'auto' }}
    >
      <div className="galactic-canvas-wrap" ref={wrapRef} />
      <div className="galactic-portal-bloom" ref={portalBloomRef} aria-hidden="true" />
      <div className="galactic-blackhole-veil" ref={blackHoleVeilRef} aria-hidden="true" />

      {/* 3D Spatial Beacons */}
      <div className="galactic-beacons-layer">
        {GALACTIC_DESTINATIONS.map((dest, idx) => {
          const dCopy = copy.destinations?.[dest.id]
          const isNear = nearestDestId === dest.id
          return (
            <button
              key={dest.id}
              type="button"
              ref={(el) => {
                beaconRefs.current[idx] = el
              }}
              className={`spatial-planet-beacon${isNear ? ' is-near' : ''}`}
              style={{ '--planet-accent': dest.accent }}
              onClick={() => triggerPlanetLanding(dest)}
              data-cursor="ENTER"
            >
              <span className="spatial-planet-beacon__dot" />
              <strong>{dCopy?.navTitle || dCopy?.shortLabel}</strong>
            </button>
          )
        })}

        <button
          type="button"
          ref={blackHoleBeaconRef}
          className="spatial-planet-beacon spatial-planet-beacon--blackhole"
          style={{ '--planet-accent': BLACK_HOLE_EASTER_EGG.accent, opacity: 0 }}
          onClick={() => triggerPlanetLanding(BLACK_HOLE_EASTER_EGG)}
          data-cursor="???"
        >
          <span className="spatial-planet-beacon__dot" />
          <strong>???</strong>
        </button>
      </div>

      {/* Compact Lower-Left Departure Plaque at Earth */}
      {atStartGate && !warpingTo && !orreryMapOpen && (
        <div className="galactic-prologue-plaque">
          <div className="galactic-prologue-plaque__id">
            <span>{copy.hero.nameLocal}</span>
          </div>
          <h1>{copy.hero.headlineLead}</h1>
          <button
            type="button"
            className="studio-btn studio-btn--primary studio-btn--compact"
            onClick={() => flyToProgress(GALACTIC_DESTINATIONS[0].t)}
          >
            <Rocket size={13} />
            <span>{copy.galaxyHud.startCruiseBtn}</span>
          </button>
        </div>
      )}

      {/* Restored SS-92 Flight Control Console from previous version */}
      <footer className="galactic-flight-console">
        <div className="flight-console__thrusters">
          <button
            type="button"
            className="flight-console__btn"
            onPointerDown={() => {
              setOrreryMapOpen(false)
              thrustHoldDirRef.current = -1
            }}
            onPointerUp={() => {
              thrustHoldDirRef.current = 0
            }}
            onPointerLeave={() => {
              thrustHoldDirRef.current = 0
            }}
            onClick={() => {
              setOrreryMapOpen(false)
              flyToProgress(targetProgressRef.current - 0.06 * speedGear)
            }}
          >
            <ChevronLeft size={14} />
            <span>{copy.galaxyHud.consoleReverse || '后退'}</span>
          </button>

          <button
            type="button"
            className="flight-console__btn flight-console__btn--thrust"
            onPointerDown={() => {
              setOrreryMapOpen(false)
              thrustHoldDirRef.current = 1
            }}
            onPointerUp={() => {
              thrustHoldDirRef.current = 0
            }}
            onPointerLeave={() => {
              thrustHoldDirRef.current = 0
            }}
            onClick={() => {
              setOrreryMapOpen(false)
              flyToProgress(targetProgressRef.current + 0.06 * speedGear)
            }}
          >
            <Rocket size={13} />
            <span>{copy.galaxyHud.consoleThrust || '推进'}</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div
          className="flight-console__scrubber"
          onClick={handleScrubberPointer}
          role="slider"
          aria-label="Heliocentric flight distance"
          tabIndex={0}
        >
          <div className="flight-console__track">
            <div className="flight-console__fill" ref={scrubberFillRef} />
          </div>
          <span className="flight-console__au" ref={auReadoutRef}>
            1.00 AU
          </span>
        </div>

        <div className="flight-console__gears" role="group" aria-label="Flight speed">
          {[
            { val: 0.6, label: copy.galaxyHud.gearSlow || '慢速' },
            { val: 1.0, label: copy.galaxyHud.gearCruise || '标准' },
            { val: 1.75, label: copy.galaxyHud.gearBoost || '加速' },
          ].map((g) => (
            <button
              key={g.val}
              type="button"
              className={`flight-gear-chip${speedGear === g.val ? ' is-active' : ''}`}
              onClick={() => setSpeedGear(g.val)}
            >
              {g.label}
            </button>
          ))}
        </div>

        <div className="flight-console__aux">
          <button
            type="button"
            className="flight-console__icon-btn"
            onClick={triggerBarrelRoll}
            title={copy.galaxyHud.consoleRoll || '侧滚机动'}
          >
            <RotateCw size={13} />
            <span>{copy.galaxyHud.consoleRoll || '侧滚'}</span>
          </button>

          <button
            type="button"
            className={`flight-console__icon-btn${orreryMapOpen ? ' is-active' : ''}`}
            onClick={() => setOrreryMapOpen((prev) => !prev)}
          >
            <Disc size={13} />
            <span>{copy.galaxyHud.starChartToggle || '太阳系平面图'}</span>
          </button>
        </div>
      </footer>
    </div>
  )
}
