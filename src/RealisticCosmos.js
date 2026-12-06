import * as THREE from 'three'

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))

const BASE_URL = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/')
const planetAssetUrl = (filename) => `${BASE_URL}textures/planets/${filename}`

// ============================================================================
// SHARED SINGLETON 2K NASA / CASSINI / NEW HORIZONS TEXTURE CACHE
// Decoded natively on browser worker threads (0ms JS main-thread stall, 16x anisotropy)
// ============================================================================
const TEXTURE_LOADER = new THREE.TextureLoader()
const TEXTURE_CACHE = new Map()
const TEXTURE_UPDATE_LISTENERS = new Set()

// Textures decode asynchronously. Until a texture's image is available the
// material has nothing to sample, which renders as a black sphere on first
// paint. These maps let callers colour the sphere with the spec colour first
// and swap the real map in the moment decoding finishes.
const TEXTURE_READY = new WeakSet()
const TEXTURE_PENDING = new WeakMap()

export function isPlanetTextureReady(tex) {
  return !!(tex && TEXTURE_READY.has(tex))
}

function whenPlanetTextureReady(tex, fn) {
  if (!tex) return
  if (TEXTURE_READY.has(tex)) {
    fn(tex)
    return
  }
  const list = TEXTURE_PENDING.get(tex) || []
  list.push(fn)
  TEXTURE_PENDING.set(tex, list)
}

export function onPlanetTextureLoaded(listener) {
  TEXTURE_UPDATE_LISTENERS.add(listener)
  return () => TEXTURE_UPDATE_LISTENERS.delete(listener)
}

function notifyTextureLoaded() {
  TEXTURE_UPDATE_LISTENERS.forEach((fn) => {
    try {
      fn()
    } catch {
      // ignore listener errors
    }
  })
}

function markShared(item) {
  if (item) {
    item.userData = { ...(item.userData || {}), shared: true }
  }
  return item
}

const IS_MOBILE_GPU =
  typeof window !== 'undefined' &&
  (window.innerWidth <= 820 || window.matchMedia?.('(pointer: coarse)').matches)

const PRELOAD_TEXTURE_MANIFEST = [
  { file: 'mars.webp', srgb: true, kb: 305 },
  { file: 'jupiter.webp', srgb: true, kb: 179 },
  { file: 'saturn.webp', srgb: true, kb: 48 },
  { file: 'saturn_ring.png', srgb: true, kb: 12 },
  { file: 'earth_day.webp', srgb: true, kb: 185 },
  { file: 'sun.webp', srgb: true, kb: 302 },
  { file: 'pluto.webp', srgb: true, kb: 228 },
  { file: 'uranus.webp', srgb: true, kb: 38 },
  { file: 'neptune.webp', srgb: true, kb: 63 },
  { file: 'venus.webp', srgb: true, kb: 53 },
  { file: 'earth_normal.webp', srgb: false, kb: 185 },
  { file: 'earth_roughness.webp', srgb: false, kb: 144 },
  { file: 'earth_clouds.webp', srgb: false, kb: 618 },
  { file: 'mercury.webp', srgb: true, kb: 565 },
  { file: 'moon.webp', srgb: true, kb: 672 },
]

const TOTAL_MANIFEST_KB = PRELOAD_TEXTURE_MANIFEST.reduce((acc, item) => acc + item.kb, 0)
const FILE_KB_MAP = new Map(PRELOAD_TEXTURE_MANIFEST.map((item) => [item.file, item.kb]))
const FILE_PROGRESS_MAP = new Map()
const PRELOAD_PROGRESS_LISTENERS = new Set()
let PRELOAD_SINGLETON_PROMISE = null

function computeWeightedTextureProgress() {
  let weightedDone = 0
  PRELOAD_TEXTURE_MANIFEST.forEach(({ file, kb }) => {
    const frac = FILE_PROGRESS_MAP.get(file) || 0
    weightedDone += kb * clamp(frac, 0, 1)
  })
  return clamp(weightedDone / Math.max(1, TOTAL_MANIFEST_KB), 0, 1)
}

function emitPreloadProgress() {
  const ratio = computeWeightedTextureProgress()
  PRELOAD_PROGRESS_LISTENERS.forEach((fn) => {
    try {
      fn(ratio)
    } catch {
      // ignore listener error
    }
  })
}

function decodeBlobToImage(blob) {
  return new Promise((resolve, reject) => {
    const objUrl = URL.createObjectURL(blob)
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .catch(() => {})
          .finally(() => resolve(img))
      } else {
        resolve(img)
      }
    }
    img.onerror = (err) => {
      URL.revokeObjectURL(objUrl)
      reject(err || new Error('Image decode failed'))
    }
    img.src = objUrl
  })
}

async function fetchTextureImageWithRetry(filename) {
  const url = planetAssetUrl(filename)
  const expectedBytes = (FILE_KB_MAP.get(filename) || 120) * 1024

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
    const timer = controller ? window.setTimeout(() => controller.abort(), 45000) : 0
    try {
      const res = await fetch(url, {
        cache: 'force-cache',
        signal: controller?.signal,
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)

      const totalHeader = Number(res.headers.get('content-length')) || expectedBytes
      let blob
      if (res.body && typeof res.body.getReader === 'function') {
        const reader = res.body.getReader()
        const chunks = []
        let received = 0
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          if (value) {
            chunks.push(value)
            received += value.byteLength
            const prev = FILE_PROGRESS_MAP.get(filename) || 0
            const nextFrac = Math.min(0.92, (received / Math.max(1024, totalHeader)) * 0.92)
            if (nextFrac > prev + 0.015) {
              FILE_PROGRESS_MAP.set(filename, nextFrac)
              emitPreloadProgress()
            }
          }
        }
        const mime = res.headers.get('content-type') || (filename.endsWith('.png') ? 'image/png' : 'image/webp')
        blob = new Blob(chunks, { type: mime })
      } else {
        blob = await res.blob()
      }

      if (timer) window.clearTimeout(timer)
      const img = await decodeBlobToImage(blob)
      return img
    } catch {
      if (timer) window.clearTimeout(timer)
      if (attempt < 2) {
        await new Promise((r) => window.setTimeout(r, 350 * (attempt + 1)))
      }
    }
  }

  // Final fallback via native HTMLImageElement if fetch stream was blocked
  return new Promise((resolve, reject) => {
    TEXTURE_LOADER.load(
      url,
      (loaded) => resolve(loaded.image),
      undefined,
      (err) => reject(err),
    )
  })
}

function getSharedPlanetTexture(filename, { srgb = true, anisotropy = 16 } = {}) {
  const key = `${filename}_${srgb ? 'srgb' : 'lin'}`
  if (TEXTURE_CACHE.has(key)) {
    return TEXTURE_CACHE.get(key)
  }

  const tex = markShared(new THREE.Texture())
  tex.userData.loaded = false
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.anisotropy = IS_MOBILE_GPU ? Math.min(4, anisotropy) : anisotropy
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.generateMipmaps = true

  const settle = (hasImage) => {
    FILE_PROGRESS_MAP.set(filename, 1)
    emitPreloadProgress()
    if (hasImage) {
      tex.userData.loaded = true
      tex.needsUpdate = true
      TEXTURE_READY.add(tex)
      const waiting = TEXTURE_PENDING.get(tex) || []
      TEXTURE_PENDING.delete(tex)
      waiting.forEach((fn) => {
        try {
          fn(tex)
        } catch {
          // ignore listener errors
        }
      })
      notifyTextureLoaded()
    }
  }

  fetchTextureImageWithRetry(filename)
    .then((img) => {
      if (img) {
        tex.image = img
        settle(true)
      } else {
        settle(false)
      }
    })
    .catch(() => {
      settle(false)
    })

  TEXTURE_CACHE.set(key, tex)
  return tex
}

export function preloadPlanetTextures(onProgress) {
  if (typeof onProgress === 'function') {
    PRELOAD_PROGRESS_LISTENERS.add(onProgress)
    onProgress(computeWeightedTextureProgress())
  }

  if (PRELOAD_SINGLETON_PROMISE) {
    return PRELOAD_SINGLETON_PROMISE
  }

  const total = PRELOAD_TEXTURE_MANIFEST.length
  let cursor = 0

  const loadOne = ({ file, srgb }) =>
    new Promise((resolve) => {
      let settled = false
      const finish = (tex) => {
        if (settled) return
        settled = true
        window.clearTimeout(hardCapTimer)
        FILE_PROGRESS_MAP.set(file, 1)
        emitPreloadProgress()
        resolve(tex)
      }
      const tex = getSharedPlanetTexture(file, { srgb })
      // Generous 120s hard safety cap so real slow networks ALWAYS finish genuine
      // planet texture download & decode instead of entering space with blank spheres!
      const hardCapTimer = window.setTimeout(() => finish(tex), 120000)
      whenPlanetTextureReady(tex, () => finish(tex))
    })

  const workerCount = Math.min(6, total)
  const workers = Array.from({ length: workerCount }, async () => {
    while (cursor < total) {
      const idx = cursor
      cursor += 1
      await loadOne(PRELOAD_TEXTURE_MANIFEST[idx])
    }
  })

  PRELOAD_SINGLETON_PROMISE = Promise.all(workers).then((res) => {
    emitPreloadProgress()
    return res
  })

  return PRELOAD_SINGLETON_PROMISE
}

export function initAllPlanetTexturesOnRenderer(renderer) {
  if (!renderer || typeof renderer.initTexture !== 'function') return
  TEXTURE_CACHE.forEach((tex) => {
    if (tex && isPlanetTextureReady(tex) && tex.image) {
      try {
        renderer.initTexture(tex)
      } catch {
        // ignore driver-specific initTexture edge cases
      }
    }
  })
  if (CACHED_URANUS_RING_TEX) {
    try {
      renderer.initTexture(CACHED_URANUS_RING_TEX)
    } catch {
      // ignore
    }
  }
  if (CACHED_CHART_TEX) {
    try {
      renderer.initTexture(CACHED_CHART_TEX)
    } catch {
      // ignore
    }
  }
}

const PLANET_SPECS = {
  sun: {
    albedo: 'sun.webp',
    fallbackColor: '#ffbe55',
    atmo: { dayColor: '#ffb84d', sunsetColor: '#ff5e00', scale: 1.24, power: 1.85, intensity: 1.38 },
  },
  mercury: {
    albedo: 'mercury.webp',
    bumpSelf: true,
    bumpScale: 0.015,
    roughness: 0.93,
    metalness: 0.03,
    fallbackColor: '#9c9791',
    atmo: { dayColor: '#cbd5e1', sunsetColor: '#94a3b8', scale: 1.022, power: 4.8, intensity: 0.1 },
  },
  venus: {
    albedo: 'venus.webp',
    bumpSelf: true,
    bumpScale: 0.004,
    roughness: 0.78,
    metalness: 0.01,
    fallbackColor: '#e3c48e',
    atmo: { dayColor: '#fde68a', sunsetColor: '#ea8c28', scale: 1.062, power: 2.8, intensity: 0.78 },
  },
  earth: {
    albedo: 'earth_day.webp',
    normal: 'earth_normal.webp',
    normalScale: 0.85,
    roughnessMap: 'earth_roughness.webp',
    clouds: 'earth_clouds.webp',
    roughness: 1.0,
    metalness: 0.08,
    fallbackColor: '#2d68b8',
    atmo: { dayColor: '#4da8ff', sunsetColor: '#ff7b3b', scale: 1.058, power: 3.15, intensity: 1.08 },
  },
  moon: {
    albedo: 'moon.webp',
    bumpSelf: true,
    bumpScale: 0.018,
    roughness: 0.95,
    metalness: 0.02,
    fallbackColor: '#a8a6a1',
    atmo: { dayColor: '#cbd5e1', sunsetColor: '#94a3b8', scale: 1.018, power: 5.2, intensity: 0.06 },
  },
  mars: {
    albedo: 'mars.webp',
    bumpSelf: true,
    bumpScale: 0.02,
    roughness: 0.89,
    metalness: 0.02,
    fallbackColor: '#c96d46',
    atmo: { dayColor: '#e99b72', sunsetColor: '#7ca8db', scale: 1.048, power: 3.4, intensity: 0.62 },
  },
  jupiter: {
    albedo: 'jupiter.webp',
    bumpSelf: true,
    bumpScale: 0.0035,
    roughness: 0.76,
    metalness: 0.01,
    fallbackColor: '#d6b289',
    atmo: { dayColor: '#f3cf98', sunsetColor: '#c77c4c', scale: 1.042, power: 3.7, intensity: 0.5 },
  },
  saturn: {
    albedo: 'saturn.webp',
    bumpSelf: true,
    bumpScale: 0.0025,
    roughness: 0.75,
    metalness: 0.01,
    fallbackColor: '#e2cca0',
    atmo: { dayColor: '#f7e3b4', sunsetColor: '#d4a36a', scale: 1.046, power: 3.5, intensity: 0.52 },
  },
  uranus: {
    albedo: 'uranus.webp',
    bumpSelf: true,
    bumpScale: 0.003,
    roughness: 0.85,
    metalness: 0.01,
    fallbackColor: '#6ab8c8',
    atmo: { dayColor: '#7dd3fc', sunsetColor: '#228be6', scale: 1.052, power: 3.3, intensity: 0.65 },
  },
  neptune: {
    albedo: 'neptune.webp',
    bumpSelf: true,
    bumpScale: 0.004,
    roughness: 0.8,
    metalness: 0.02,
    fallbackColor: '#2d58c8',
    atmo: { dayColor: '#478eff', sunsetColor: '#1d4ed8', scale: 1.056, power: 3.0, intensity: 0.82 },
  },
  pluto: {
    albedo: 'pluto.webp',
    bumpSelf: true,
    bumpScale: 0.018,
    roughness: 0.86,
    metalness: 0.02,
    fallbackColor: '#bfa28c',
    atmo: { dayColor: '#7ec3ff', sunsetColor: '#4b83d6', scale: 1.068, power: 2.75, intensity: 0.68 },
  },
}

// Kick off background HTTP cache warmup for ALL planets in first-seen priority order
export function preloadPrimaryPlanetTextures() {
  const files = [
    ['sun.webp', true],
    ['earth_day.webp', true],
    ['mars.webp', true],
    ['jupiter.webp', true],
    ['saturn.webp', true],
    ['saturn_ring.png', true],
    ['venus.webp', true],
    ['mercury.webp', true],
    ['uranus.webp', true],
    ['neptune.webp', true],
    ['pluto.webp', true],
    ['earth_clouds.webp', false],
    ['earth_normal.webp', false],
    ['earth_roughness.webp', false],
    ['moon.webp', true],
  ]
  files.forEach(([file, srgb]) => {
    getSharedPlanetTexture(file, { srgb })
  })
}

// ============================================================================
// RAYLEIGH / MIE ATMOSPHERIC LIMB SCATTERING SHELL (Zero shader loops, 100% WebGL safe)
// ============================================================================
const ATMOSPHERE_VERT = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const ATMOSPHERE_FRAG = /* glsl */ `
  precision mediump float;
  uniform vec3 uSunDir;
  uniform vec3 uDayColor;
  uniform vec3 uSunsetColor;
  uniform float uPower;
  uniform float uIntensity;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 n = normalize(vWorldNormal);
    float ndv = abs(dot(n, viewDir));
    float fresnel = pow(clamp(1.0 - ndv, 0.0, 1.0), uPower);
    float sunAlign = dot(n, normalize(uSunDir));
    float dayMask = smoothstep(-0.38, 0.48, sunAlign);
    vec3 scatter = mix(uSunsetColor, uDayColor, smoothstep(-0.16, 0.36, sunAlign));
    float alpha = fresnel * (0.14 + 0.86 * dayMask) * uIntensity;
    gl_FragColor = vec4(scatter, clamp(alpha, 0.0, 0.92));
  }
`

export function createAtmosphereMesh(reg, radius, options = {}) {
  const {
    sunDir = new THREE.Vector3(0.65, 0.42, 0.62).normalize(),
    dayColor = '#5da9ff',
    sunsetColor = '#ff8b4d',
    scale = 1.058,
    power = 3.1,
    intensity = 0.9,
    segments = 48,
  } = options

  const segW = Math.max(28, segments)
  const segH = Math.max(20, Math.round(segW * 0.75))
  const geo = reg(new THREE.SphereGeometry(radius * scale, segW, segH))
  const mat = reg(
    new THREE.ShaderMaterial({
      vertexShader: ATMOSPHERE_VERT,
      fragmentShader: ATMOSPHERE_FRAG,
      uniforms: {
        uSunDir: { value: sunDir.clone().normalize() },
        uDayColor: { value: new THREE.Color(dayColor) },
        uSunsetColor: { value: new THREE.Color(sunsetColor) },
        uPower: { value: power },
        uIntensity: { value: intensity },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    }),
  )
  return new THREE.Mesh(geo, mat)
}

// ============================================================================
// AUTHENTIC CASSINI RADIAL RING GEOMETRY + URANUS EPSILON RING TEXTURE
// ============================================================================
let CACHED_URANUS_RING_TEX = null

function getUranusRingTexture() {
  if (CACHED_URANUS_RING_TEX) return CACHED_URANUS_RING_TEX
  const w = 1024
  const h = 16
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  const img = ctx.createImageData(w, h)
  const data = img.data

  // Authentic JWST 13-ringlet profile: dusty inner Zeta veil + 6,5,4,Alpha,Beta,Eta,Gamma,Delta,Lambda,Epsilon ringlets
  const ringlets = [
    [0.34, 0.008, 0.34],
    [0.39, 0.007, 0.38],
    [0.44, 0.007, 0.42],
    [0.51, 0.011, 0.56],
    [0.57, 0.01, 0.52],
    [0.63, 0.008, 0.38],
    [0.69, 0.009, 0.48],
    [0.75, 0.01, 0.54],
    [0.82, 0.006, 0.3],
    [0.9, 0.022, 0.92], // Bright outer Epsilon ring
  ]

  for (let x = 0; x < w; x += 1) {
    const u = x / (w - 1)
    // Broad gossamer inner Zeta dust sheet
    let density = Math.exp(-Math.pow((u - 0.18) / 0.11, 2)) * 0.18
    for (let k = 0; k < ringlets.length; k += 1) {
      const [center, width, amp] = ringlets[k]
      density += Math.exp(-Math.pow((u - center) / width, 2)) * amp
    }
    const edgeSoft = clamp(u / 0.04) * clamp((1 - u) / 0.04)
    const alpha = clamp(density * edgeSoft, 0, 0.92) * 255
    const warmMix = smoothstepInline(0.45, 0.95, u)
    const cr = 186 + warmMix * 52
    const cg = 224 + warmMix * 20
    const cb = 246 - warmMix * 14

    for (let y = 0; y < h; y += 1) {
      const idx = (y * w + x) * 4
      data[idx] = cr
      data[idx + 1] = cg
      data[idx + 2] = cb
      data[idx + 3] = alpha
    }
  }
  ctx.putImageData(img, 0, 0)
  const tex = markShared(new THREE.CanvasTexture(canvas))
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 16
  CACHED_URANUS_RING_TEX = tex
  return tex
}

function smoothstepInline(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1)
  return t * t * (3 - 2 * t)
}

function createRadialRingGeometry(innerRadius, outerRadius, thetaSegments = 128) {
  const geo = new THREE.RingGeometry(innerRadius, outerRadius, thetaSegments, 1)
  const pos = geo.attributes.position
  const uv = geo.attributes.uv
  const span = Math.max(0.0001, outerRadius - innerRadius)
  const tmp = new THREE.Vector3()

  for (let i = 0; i < pos.count; i += 1) {
    tmp.fromBufferAttribute(pos, i)
    const u = clamp((tmp.length() - innerRadius) / span, 0, 1)
    uv.setXY(i, u, 0.5)
  }
  uv.needsUpdate = true
  return geo
}

export function createSaturnRingsTexture() {
  return getSharedPlanetTexture('saturn_ring.png', { srgb: true, anisotropy: 16 })
}

// ============================================================================
// PHOTOREALISTIC 2K NASA PLANET BUILDER
// ============================================================================
export function buildRealisticPlanetGroup(
  kind,
  radius,
  reg,
  sunDir = new THREE.Vector3(0.6, 0.4, 0.6).normalize(),
  qualityHint = 512,
) {
  const group = new THREE.Group()
  const spec = PLANET_SPECS[kind] || PLANET_SPECS.mars
  const isSun = kind === 'sun'

  const segW = qualityHint >= 768 ? 80 : qualityHint <= 256 ? 36 : 64
  const segH = qualityHint >= 768 ? 60 : qualityHint <= 256 ? 26 : 48

  const colorTex = getSharedPlanetTexture(spec.albedo, { srgb: true, anisotropy: 16 })
  const sphereGeo = reg(new THREE.SphereGeometry(radius, segW, segH))

  let sphereMat
  const albedoReady = isPlanetTextureReady(colorTex)
  if (isSun) {
    sphereMat = reg(
      new THREE.MeshBasicMaterial({
        map: albedoReady ? colorTex : null,
        color: albedoReady ? '#fff8ea' : spec.fallbackColor || '#ffbe55',
      }),
    )
  } else {
    const matConfig = {
      map: albedoReady ? colorTex : null,
      color: albedoReady ? '#ffffff' : spec.fallbackColor || '#ffffff',
      roughness: spec.roughness ?? 0.85,
      metalness: spec.metalness ?? 0.02,
    }

    let normalTex = null
    if (spec.normal) {
      normalTex = getSharedPlanetTexture(spec.normal, { srgb: false, anisotropy: 8 })
      if (isPlanetTextureReady(normalTex)) {
        matConfig.normalMap = normalTex
        matConfig.normalScale = new THREE.Vector2(spec.normalScale || 0.8, spec.normalScale || 0.8)
      }
    } else if (spec.bumpSelf && albedoReady) {
      matConfig.bumpMap = colorTex
      matConfig.bumpScale = radius * (spec.bumpScale || 0.012)
    }

    let roughTex = null
    if (spec.roughnessMap) {
      roughTex = getSharedPlanetTexture(spec.roughnessMap, { srgb: false, anisotropy: 8 })
      if (isPlanetTextureReady(roughTex)) {
        matConfig.roughnessMap = roughTex
      }
    }

    sphereMat = reg(new THREE.MeshStandardMaterial(matConfig))

    if (normalTex && !matConfig.normalMap) {
      whenPlanetTextureReady(normalTex, (loadedTex) => {
        sphereMat.normalMap = loadedTex
        sphereMat.normalScale = new THREE.Vector2(spec.normalScale || 0.8, spec.normalScale || 0.8)
        sphereMat.needsUpdate = true
      })
    }
    if (roughTex && !matConfig.roughnessMap) {
      whenPlanetTextureReady(roughTex, (loadedTex) => {
        sphereMat.roughnessMap = loadedTex
        sphereMat.needsUpdate = true
      })
    }
  }

  // Swap in the real albedo the instant decoding finishes. Until then the sphere
  // wears its spec colour instead of sampling an empty texture (which is black).
  if (!albedoReady) {
    whenPlanetTextureReady(colorTex, () => {
      sphereMat.map = colorTex
      sphereMat.color.set(isSun ? '#fff8ea' : '#ffffff')
      if (spec.bumpSelf && !spec.normal && sphereMat.bumpMap === null) {
        sphereMat.bumpMap = colorTex
        sphereMat.bumpScale = radius * (spec.bumpScale || 0.012)
      }
      sphereMat.needsUpdate = true
    })
  }

  const planetMesh = new THREE.Mesh(sphereGeo, sphereMat)
  group.add(planetMesh)

  let cloudMesh = null
  if (spec.clouds) {
    const cloudTex = getSharedPlanetTexture(spec.clouds, { srgb: false, anisotropy: 12 })
    const cloudGeo = reg(new THREE.SphereGeometry(radius * 1.013, segW, segH))
    const cloudReady = isPlanetTextureReady(cloudTex)
    const cloudMat = reg(
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        alphaMap: cloudReady ? cloudTex : null,
        transparent: true,
        // Keep the shell invisible until its alpha map decodes, otherwise an
        // empty alpha map paints a solid white ball over the planet.
        opacity: cloudReady ? 0.9 : 0,
        roughness: 0.88,
        metalness: 0.0,
        depthWrite: false,
      }),
    )
    if (!cloudReady) {
      whenPlanetTextureReady(cloudTex, () => {
        cloudMat.alphaMap = cloudTex
        cloudMat.opacity = 0.9
        cloudMat.needsUpdate = true
      })
    }
    cloudMesh = new THREE.Mesh(cloudGeo, cloudMat)
    group.add(cloudMesh)
  }

  const atmosphereMesh = createAtmosphereMesh(reg, radius, {
    sunDir: isSun ? new THREE.Vector3(0, 1, 0) : sunDir,
    segments: segW,
    ...spec.atmo,
  })
  group.add(atmosphereMesh)

  let ringsMesh = null
  if (kind === 'saturn') {
    const ringTex = createSaturnRingsTexture()
    const ringReady = isPlanetTextureReady(ringTex)
    const ringGeo = reg(createRadialRingGeometry(radius * 1.23, radius * 2.42, 128))
    const ringMat = reg(
      new THREE.MeshStandardMaterial({
        map: ringReady ? ringTex : null,
        color: '#fff4de',
        emissive: '#d8c198',
        emissiveMap: ringReady ? ringTex : null,
        emissiveIntensity: 0.42,
        transparent: true,
        alphaTest: 0.01,
        roughness: 0.64,
        metalness: 0.04,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    )
    if (!ringReady) {
      whenPlanetTextureReady(ringTex, () => {
        ringMat.map = ringTex
        ringMat.emissiveMap = ringTex
        ringMat.needsUpdate = true
      })
    }
    ringsMesh = new THREE.Mesh(ringGeo, ringMat)
    ringsMesh.rotation.x = Math.PI * 0.41
    ringsMesh.rotation.y = 0.22
    group.add(ringsMesh)
  } else if (kind === 'uranus') {
    const uRingTex = getUranusRingTexture()
    const uRingGeo = reg(createRadialRingGeometry(radius * 1.32, radius * 2.14, 128))
    const uRingMat = reg(
      new THREE.MeshBasicMaterial({
        map: uRingTex,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    )
    ringsMesh = new THREE.Mesh(uRingGeo, uRingMat)
    ringsMesh.rotation.set(1.06, 0.36, -0.4)
    group.add(ringsMesh)
  }

  return { group, planetMesh, cloudMesh, atmosphereMesh, ringsMesh }
}

// ============================================================================
// LUSH HIGH-DEFINITION STARFIELD + DIFFRACTION JEWEL STARS (Up to 20,000 crisp stars!)
// ============================================================================
const STARFIELD_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aJewel;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vJewel;

  void main() {
    vColor = color;
    vJewel = aJewel;
    float speed = mix(1.4, 2.5, aJewel);
    float twinkle = (0.78 + 0.22 * sin(uTime * speed + aPhase));
    vAlpha = twinkle * uOpacity;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float maxPt = aJewel > 0.5 ? 11.5 : 5.2;
    gl_PointSize = clamp(aSize * uPixelRatio * (210.0 / max(8.0, -mvPosition.z)), 0.85, maxPt);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const STARFIELD_FRAG = /* glsl */ `
  precision mediump float;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vJewel;

  void main() {
    vec2 uv = (gl_PointCoord - vec2(0.5)) * 2.0;
    float d = length(uv);
    if (d > 1.0) discard;

    // Tack-sharp pinpoint star core (NO blurry grey puffs!)
    float core = exp(-d * d * 14.0);
    float halo = exp(-d * d * 3.8) * 0.34;

    // Crisp 4-point optical telescope diffraction spikes on bright jewel stars
    float spikeX = exp(-abs(uv.y) * 20.0) * exp(-abs(uv.x) * 3.2);
    float spikeY = exp(-abs(uv.x) * 20.0) * exp(-abs(uv.y) * 3.2);
    float spikes = (spikeX + spikeY) * vJewel * 0.65;

    float intensity = clamp((core + halo + spikes) * vAlpha, 0.0, 1.0);
    if (intensity < 0.01) discard;
    vec3 outCol = mix(vColor, vec3(1.0), core * 0.55);
    gl_FragColor = vec4(outCol, intensity);
  }
`

export function createRealisticStarfield(reg, options = {}) {
  const {
    count = 16000,
    zMin = -520,
    zMax = 140,
    spreadX = 420,
    spreadY = 260,
    pixelRatio = 1.6,
  } = options

  const n = Math.min(count, 22000)
  const positions = new Float32Array(n * 3)
  const colors = new Float32Array(n * 3)
  const sizes = new Float32Array(n)
  const phases = new Float32Array(n)
  const jewels = new Float32Array(n)

  const starPalette = [
    new THREE.Color('#9ec5ff'), // O/B sapphire-blue
    new THREE.Color('#cfe2ff'), // B/A ice-blue
    new THREE.Color('#ffffff'), // A/F pure diamond-white
    new THREE.Color('#fff7e8'), // F/G warm white
    new THREE.Color('#ffe2b4'), // G/K champagne-gold
    new THREE.Color('#ffc184'), // K/M warm amber
    new THREE.Color('#e3c8ff'), // Subtle celestial lilac-white
  ]

  for (let i = 0; i < n; i += 1) {
    const modeRoll = Math.random()
    let x = (Math.random() - 0.5) * spreadX
    let y = (Math.random() - 0.5) * spreadY
    const z = zMin + Math.random() * (zMax - zMin)

    if (modeRoll < 0.52) {
      // Rich diagonal Milky Way star-river with braided star-clouds!
      const bandT = (Math.random() - 0.5) * spreadX
      const gaussian =
        (Math.random() + Math.random() + Math.random() - 1.5) * (spreadY * 0.145)
      const wave = Math.sin(bandT * 0.018 + z * 0.006) * 7.5
      x = bandT
      y = bandT * 0.34 + wave + gaussian
    } else if (modeRoll < 0.64) {
      // Subtle secondary star-stream / open clusters
      const clusterIdx = i % 7
      const cx = ((clusterIdx * 97) % 260) - 130
      const cy = ((clusterIdx * 53) % 140) - 70
      x = cx + (Math.random() + Math.random() - 1) * 34
      y = cy + (Math.random() + Math.random() - 1) * 24
    }

    positions[i * 3] = x
    positions[i * 3 + 1] = y
    positions[i * 3 + 2] = z

    const c = starPalette[Math.floor(Math.pow(Math.random(), 1.25) * starPalette.length)]
    const roll = Math.random()
    const isJewel = roll > 0.968 ? 1.0 : 0.0
    const dim = isJewel > 0.5 ? 0.95 : 0.58 + Math.random() * 0.42

    colors[i * 3] = c.r * dim
    colors[i * 3 + 1] = c.g * dim
    colors[i * 3 + 2] = c.b * dim

    sizes[i] =
      isJewel > 0.5
        ? 3.2 + Math.random() * 2.4
        : roll > 0.86
          ? 1.55 + Math.random() * 0.95
          : 0.72 + Math.random() * 0.78
    phases[i] = Math.random() * Math.PI * 2
    jewels[i] = isJewel
  }

  const geo = reg(new THREE.BufferGeometry())
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
  geo.setAttribute('aJewel', new THREE.BufferAttribute(jewels, 1))

  const mat = reg(
    new THREE.ShaderMaterial({
      vertexShader: STARFIELD_VERT,
      fragmentShader: STARFIELD_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(pixelRatio, 2.0) },
        uOpacity: { value: 1.0 },
      },
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  )

  return { points: new THREE.Points(geo, mat), material: mat }
}

// ============================================================================
// FULL SOLAR SYSTEM PLANAR ORRERY (Real monotonic astrophysical size hierarchy!)
// ============================================================================
export const FULL_SOLAR_ORBITS = [
  { id: 'mercury', kind: 'mercury', name: 'MERCURY · 0.39 AU', r: 3.1, size: 0.28, angle: 0.85, speed: 0.48 },
  { id: 'venus', kind: 'venus', name: 'VENUS · 0.72 AU', r: 4.9, size: 0.49, angle: 2.35, speed: 0.35 },
  { id: 'earth', kind: 'earth', name: 'EARTH · 1.00 AU', r: 7.0, size: 0.52, angle: 1.48, speed: 0.26, isOrigin: true },
  { id: 'mars', kind: 'mars', name: 'MARS · 1.52 AU', r: 9.2, size: 0.38, angle: 0.72, speed: 0.2, destId: 'mars' },
  { id: 'jupiter', kind: 'jupiter', name: 'JUPITER · 5.20 AU', r: 14.2, size: 1.38, angle: 2.15, speed: 0.11, destId: 'jupiter' },
  { id: 'saturn', kind: 'saturn', name: 'SATURN · 9.58 AU', r: 18.8, size: 1.16, angle: -0.58, speed: 0.08, destId: 'saturn' },
  { id: 'uranus', kind: 'uranus', name: 'URANUS · 19.2 AU', r: 22.8, size: 0.72, angle: -2.18, speed: 0.055 },
  { id: 'neptune', kind: 'neptune', name: 'NEPTUNE · 30.1 AU', r: 26.2, size: 0.7, angle: 0.18, speed: 0.042 },
  { id: 'pluto', kind: 'pluto', name: 'PLUTO · 39.5 AU', r: 29.4, size: 0.24, angle: 1.65, speed: 0.032, destId: 'pluto', inclined: 0.09 },
]

let CACHED_CHART_TEX = null

function createSolarSystemChartTexture(maxAnisotropy = 4) {
  if (CACHED_CHART_TEX) return CACHED_CHART_TEX
  const size = 1024
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const c = size * 0.5
  const pxPerUnit = c / 33.5

  ctx.clearRect(0, 0, size, size)

  const glow = ctx.createRadialGradient(c, c, 4, c, c, c * 0.98)
  glow.addColorStop(0.0, 'rgba(255, 206, 112, 0.34)')
  glow.addColorStop(0.08, 'rgba(255, 168, 76, 0.14)')
  glow.addColorStop(0.32, 'rgba(116, 162, 238, 0.06)')
  glow.addColorStop(0.75, 'rgba(56, 98, 178, 0.035)')
  glow.addColorStop(1.0, 'rgba(4, 7, 15, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, size, size)

  ctx.save()
  ctx.translate(c, c)

  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180
    const isCardinal = deg % 90 === 0
    const isMajor = deg % 30 === 0
    if (isMajor) {
      ctx.strokeStyle = isCardinal ? 'rgba(229, 201, 155, 0.24)' : 'rgba(148, 184, 246, 0.09)'
      ctx.lineWidth = isCardinal ? 1.2 : 0.8
      ctx.beginPath()
      ctx.moveTo(Math.cos(rad) * (2.2 * pxPerUnit), Math.sin(rad) * (2.2 * pxPerUnit))
      ctx.lineTo(Math.cos(rad) * (32.2 * pxPerUnit), Math.sin(rad) * (32.2 * pxPerUnit))
      ctx.stroke()
    }
    const rOuter = 32.4 * pxPerUnit
    const rInner = (isMajor ? 31.6 : 32.0) * pxPerUnit
    ctx.strokeStyle = isMajor ? 'rgba(229, 201, 155, 0.5)' : 'rgba(148, 184, 246, 0.2)'
    ctx.lineWidth = isMajor ? 1.2 : 0.8
    ctx.beginPath()
    ctx.moveTo(Math.cos(rad) * rInner, Math.sin(rad) * rInner)
    ctx.lineTo(Math.cos(rad) * rOuter, Math.sin(rad) * rOuter)
    ctx.stroke()
  }

  ctx.font = '500 10px "DM Mono", monospace'
  ctx.textBaseline = 'middle'

  FULL_SOLAR_ORBITS.forEach((orb) => {
    const rPx = orb.r * pxPerUnit
    const isFeatured = Boolean(orb.destId || orb.isOrigin)

    ctx.save()
    if (orb.id === 'pluto') {
      ctx.setLineDash([7, 5])
    }
    ctx.strokeStyle = orb.isOrigin
      ? 'rgba(96, 165, 250, 0.72)'
      : isFeatured
        ? 'rgba(229, 201, 155, 0.58)'
        : 'rgba(148, 184, 246, 0.28)'
    ctx.lineWidth = isFeatured ? 1.4 : 0.9
    ctx.beginPath()
    ctx.arc(0, 0, rPx, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()

    const labelAngle = -Math.PI * 0.48 + (orb.r % 3) * 0.08
    const lx = Math.cos(labelAngle) * (rPx + 8)
    const ly = Math.sin(labelAngle) * (rPx + 8)
    ctx.fillStyle = isFeatured ? 'rgba(248, 236, 212, 0.78)' : 'rgba(176, 202, 242, 0.48)'
    ctx.fillText(orb.name, lx, ly)
  })

  ctx.restore()

  const tex = markShared(new THREE.CanvasTexture(canvas))
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = maxAnisotropy
  CACHED_CHART_TEX = tex
  return tex
}

function createBeltParticles(reg, count, rMin, rMax, colorHex, ySpread = 0.35, size = 0.12) {
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const baseCol = new THREE.Color(colorHex)

  for (let i = 0; i < count; i += 1) {
    const a = Math.random() * Math.PI * 2
    const r = rMin + Math.random() * (rMax - rMin)
    const y = (Math.random() + Math.random() - 1) * ySpread
    positions[i * 3] = Math.cos(a) * r
    positions[i * 3 + 1] = y
    positions[i * 3 + 2] = Math.sin(a) * r

    const shade = 0.55 + Math.random() * 0.45
    colors[i * 3] = baseCol.r * shade
    colors[i * 3 + 1] = baseCol.g * shade
    colors[i * 3 + 2] = baseCol.b * shade
  }

  const geo = reg(new THREE.BufferGeometry())
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

  const mat = reg(
    new THREE.PointsMaterial({
      size,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  )
  return { points: new THREE.Points(geo, mat), material: mat }
}

export function buildFullSolarSystemOrrery(
  reg,
  maxAnisotropy = 4,
  destinationsById = {},
  lightParent = null,
  stageOffset = null,
) {
  const root = new THREE.Group()

  const chartTex = createSolarSystemChartTexture(maxAnisotropy)
  const discGeo = reg(new THREE.PlaneGeometry(67, 67))
  discGeo.rotateX(-Math.PI * 0.5)
  const discMat = reg(
    new THREE.MeshBasicMaterial({
      map: chartTex,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  )
  root.add(new THREE.Mesh(discGeo, discMat))

  const sunGroup = buildRealisticPlanetGroup('sun', 1.48, reg, new THREE.Vector3(0, 1, 0), 256)
  sunGroup.group.position.set(0, 0.2, 0)
  root.add(sunGroup.group)

  const solarLight = new THREE.PointLight('#fff0d2', lightParent ? 0 : 3.4, 90, 0.4)
  if (lightParent) {
    // Keep PointLight permanently visible on scene so toggling the Orrery group's
    // visibility NEVER mutates NUM_POINT_LIGHTS or recompiles shaders mid-flight!
    solarLight.position.set(
      stageOffset ? stageOffset.x : 0,
      (stageOffset ? stageOffset.y : 0) + 1.2,
      stageOffset ? stageOffset.z : 0,
    )
    lightParent.add(solarLight)
  } else {
    solarLight.position.set(0, 1.2, 0)
    root.add(solarLight)
  }

  const asteroidBelt = createBeltParticles(reg, 900, 10.6, 12.6, '#d6c2a5', 0.28, 0.12)
  root.add(asteroidBelt.points)

  const kuiperBelt = createBeltParticles(reg, 1100, 30.2, 33.0, '#93c5fd', 0.52, 0.13)
  root.add(kuiperBelt.points)

  const clickableMeshes = []
  const planetNodes = FULL_SOLAR_ORBITS.map((spec) => {
    const sunDir = new THREE.Vector3(-Math.cos(spec.angle), 0.15, -Math.sin(spec.angle)).normalize()
    const pObj = buildRealisticPlanetGroup(spec.kind, spec.size, reg, sunDir, 256)

    if (spec.kind === 'earth') {
      const moonOrbit = new THREE.Mesh(
        reg(new THREE.TorusGeometry(spec.size * 2.1, 0.018, 8, 40)),
        reg(
          new THREE.MeshBasicMaterial({
            color: '#93c5fd',
            transparent: true,
            opacity: 0.72,
          }),
        ),
      )
      moonOrbit.rotation.x = Math.PI * 0.5
      pObj.group.add(moonOrbit)
    }

    if (spec.destId && destinationsById[spec.destId]) {
      pObj.planetMesh.userData.dest = destinationsById[spec.destId]
      clickableMeshes.push(pObj.planetMesh)

      const hitSphere = new THREE.Mesh(
        reg(new THREE.SphereGeometry(Math.max(spec.size * 2.4, 1.35), 12, 10)),
        reg(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })),
      )
      hitSphere.userData.dest = destinationsById[spec.destId]
      pObj.group.add(hitSphere)
      clickableMeshes.push(hitSphere)
    }

    root.add(pObj.group)
    return { ...spec, ...pObj }
  })

  return {
    group: root,
    solarLight,
    discMat,
    sunGroup,
    asteroidBelt,
    kuiperBelt,
    planetNodes,
    clickableMeshes,
    update(timeSec, opacity = 1) {
      solarLight.intensity = opacity * 3.4
      discMat.opacity = opacity * 0.95
      asteroidBelt.material.opacity = opacity * 0.72
      kuiperBelt.material.opacity = opacity * 0.68
      asteroidBelt.points.rotation.y = timeSec * 0.025
      kuiperBelt.points.rotation.y = timeSec * 0.009
      sunGroup.planetMesh.rotation.y = timeSec * 0.08

      planetNodes.forEach((p) => {
        const ang = p.angle + timeSec * p.speed * 0.35
        const px = Math.cos(ang) * p.r
        const pz = Math.sin(ang) * p.r
        const py = 0.22 + (p.inclined ? Math.sin(ang) * p.r * p.inclined : 0)
        p.group.position.set(px, py, pz)
        p.planetMesh.rotation.y = timeSec * 0.32
        if (p.cloudMesh) p.cloudMesh.rotation.y = timeSec * 0.42
        if (p.atmosphereMesh?.material?.uniforms?.uSunDir) {
          p.atmosphereMesh.material.uniforms.uSunDir.value
            .set(-px, 0.25, -pz)
            .normalize()
        }
      })
    },
    getPlanetWorldPos(kind, outVec = new THREE.Vector3()) {
      const node = planetNodes.find((n) => n.kind === kind)
      if (!node) return outVec.set(0, 0, 0)
      return node.group.getWorldPosition(outVec)
    },
  }
}
