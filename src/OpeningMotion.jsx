import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { ArrowRight } from 'lucide-react'
import { createHeroSpacecraft } from './HeroSpacecraft'
import {
  buildFullSolarSystemOrrery,
  createRealisticStarfield,
  initAllPlanetTexturesOnRenderer,
  preloadPrimaryPlanetTextures,
} from './RealisticCosmos'
import './OpeningMotion.css'

// 15.2s Pure Visual Opening Sequence (Zero meta-explanatory HUD text!):
// 0. Golden SketchySaturn92 emblem glows awake on the starport floor while 2K WebP planet textures preload in background
// 1. 5 woodland animals emerge gently with staggered entrance and wander casually in scattered positions
// 2. SS-92's silhouette shadow sweeps over the floor & hovers overhead
// 3. Wide UFO starlight beam shines down and lifts multiple animals up TOGETHER simultaneously!
// 4. SS-92 glides SLOWLY and gracefully outward from Earth across the Full Solar System Planar Map!
const TOTAL_DURATION_MS = 15200

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v))
const phase = (p, start, end) => clamp((p - start) / (end - start))
const lerp = (a, b, t) => a + (b - a) * t

const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3)
const easeOutQuart = (x) => 1 - Math.pow(1 - x, 4)
const easeInOutCubic = (x) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2

function buildFloorTextures(maxAnisotropy = 4) {
  const size = 1024
  const colorCanvas = document.createElement('canvas')
  colorCanvas.width = size
  colorCanvas.height = size
  const ctx = colorCanvas.getContext('2d')

  const baseGrad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.49,
    size * 0.04,
    size * 0.5,
    size * 0.5,
    size * 0.54,
  )
  baseGrad.addColorStop(0, '#363d55')
  baseGrad.addColorStop(0.45, '#262b3e')
  baseGrad.addColorStop(0.78, '#141824')
  baseGrad.addColorStop(1, '#04060c')
  ctx.fillStyle = baseGrad
  ctx.fillRect(0, 0, size, size)

  const warmWash = ctx.createRadialGradient(
    size * 0.48,
    size * 0.45,
    size * 0.03,
    size * 0.5,
    size * 0.48,
    size * 0.46,
  )
  warmWash.addColorStop(0, 'rgba(229, 201, 155, 0.24)')
  warmWash.addColorStop(0.42, 'rgba(138, 180, 248, 0.12)')
  warmWash.addColorStop(0.72, 'rgba(142, 232, 200, 0.06)')
  warmWash.addColorStop(1, 'rgba(4, 6, 12, 0)')
  ctx.fillStyle = warmWash
  ctx.fillRect(0, 0, size, size)

  ctx.save()
  ctx.translate(size * 0.5, size * 0.5)
  ctx.rotate(-0.34)
  const shafts = [
    { y: -320, h: 190, alpha: 0.14, tint: '245, 221, 182' },
    { y: -20, h: 265, alpha: 0.2, tint: '248, 228, 194' },
    { y: 285, h: 170, alpha: 0.11, tint: '162, 196, 250' },
  ]
  shafts.forEach((s) => {
    const sg = ctx.createLinearGradient(0, s.y - s.h * 0.5, 0, s.y + s.h * 0.5)
    sg.addColorStop(0, `rgba(${s.tint}, 0)`)
    sg.addColorStop(0.24, `rgba(${s.tint}, ${s.alpha})`)
    sg.addColorStop(0.76, `rgba(${s.tint}, ${s.alpha * 0.9})`)
    sg.addColorStop(1, `rgba(${s.tint}, 0)`)
    ctx.fillStyle = sg
    ctx.fillRect(-size, s.y - s.h * 0.5, size * 2, s.h)
  })
  ctx.restore()

  const colorTex = new THREE.CanvasTexture(colorCanvas)
  colorTex.colorSpace = THREE.SRGBColorSpace
  colorTex.anisotropy = maxAnisotropy
  return colorTex
}

function buildInscriptionTextures(inscription = 'SketchySaturn92', maxAnisotropy = 4) {
  const w = 2048
  const h = 1024

  const colorCanvas = document.createElement('canvas')
  colorCanvas.width = w
  colorCanvas.height = h
  const ctx = colorCanvas.getContext('2d')

  const emissiveCanvas = document.createElement('canvas')
  emissiveCanvas.width = w
  emissiveCanvas.height = h
  const eCtx = emissiveCanvas.getContext('2d')

  const fontFamily = '"Cormorant Garamond", "Instrument Serif", Georgia, serif'

  ctx.save()
  ctx.translate(w * 0.5, h * 0.5)
  ctx.scale(1, 1.38)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if ('letterSpacing' in ctx) ctx.letterSpacing = '5px'
  ctx.font = `500 184px ${fontFamily}`

  const safeTextMaxW = w * 0.86
  ctx.fillStyle = 'rgba(6, 7, 12, 0.82)'
  ctx.fillText(inscription, 0, 6, safeTextMaxW)

  const textGrad = ctx.createLinearGradient(-760, -70, 760, 70)
  textGrad.addColorStop(0, '#e5c99b')
  textGrad.addColorStop(0.46, '#f8efe0')
  textGrad.addColorStop(0.78, '#e8cfa4')
  textGrad.addColorStop(1, '#a8c6fa')
  ctx.fillStyle = textGrad
  ctx.fillText(inscription, 0, 0, safeTextMaxW)
  ctx.restore()

  eCtx.save()
  eCtx.translate(w * 0.5, h * 0.5)
  eCtx.scale(1, 1.38)
  eCtx.textAlign = 'center'
  eCtx.textBaseline = 'middle'
  if ('letterSpacing' in eCtx) eCtx.letterSpacing = '5px'
  eCtx.font = `500 184px ${fontFamily}`
  eCtx.fillStyle = '#f5dfb8'
  eCtx.fillText(inscription, 0, 0, safeTextMaxW)
  eCtx.restore()

  const colorTex = new THREE.CanvasTexture(colorCanvas)
  colorTex.colorSpace = THREE.SRGBColorSpace
  colorTex.anisotropy = maxAnisotropy

  const emissiveTex = new THREE.CanvasTexture(emissiveCanvas)
  emissiveTex.colorSpace = THREE.SRGBColorSpace
  emissiveTex.anisotropy = maxAnisotropy

  return { colorTex, emissiveTex }
}

function buildTractorBeamConeTexture() {
  const w = 128
  const h = 256
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  const grad = ctx.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0.0, 'rgba(226, 250, 255, 0.88)')
  grad.addColorStop(0.22, 'rgba(154, 232, 255, 0.48)')
  grad.addColorStop(0.68, 'rgba(142, 232, 200, 0.24)')
  grad.addColorStop(0.94, 'rgba(229, 201, 155, 0.12)')
  grad.addColorStop(1.0, 'rgba(229, 201, 155, 0.0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  return tex
}

function buildGroundSpotlightTexture() {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')

  const g = ctx.createRadialGradient(size * 0.5, size * 0.5, 4, size * 0.5, size * 0.5, size * 0.49)
  g.addColorStop(0.0, 'rgba(255, 252, 240, 0.88)')
  g.addColorStop(0.35, 'rgba(158, 240, 255, 0.52)')
  g.addColorStop(0.7, 'rgba(142, 232, 200, 0.20)')
  g.addColorStop(1.0, 'rgba(142, 232, 200, 0.0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function createClayAnimal(spec, trackedDisposables) {
  const root = new THREE.Group()
  const bodyRig = new THREE.Group()
  root.add(bodyRig)

  const makeMat = (color, roughness = 0.8, metalness = 0.04) => {
    const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness })
    trackedDisposables.push(mat)
    return mat
  }

  const reg = (geo) => {
    trackedDisposables.push(geo)
    return geo
  }

  const furMat = makeMat(spec.fur, 0.82, 0.03)
  const creamMat = makeMat(spec.cream || '#f5efe6', 0.78, 0.02)
  const darkMat = makeMat(spec.dark || '#28242a', 0.76, 0.05)
  const accentMat = makeMat(spec.accent || '#8ab4f8', 0.72, 0.08)
  const innerEarMat = makeMat(spec.innerEar || '#e5b8b0', 0.82, 0.02)

  const isBunny = spec.species === 'bunny'

  const makePawLeg = (x, z, useDarkPaw = false) => {
    const pivot = new THREE.Group()
    pivot.position.set(x, 0.25, z)

    const legGeo = reg(new THREE.CapsuleGeometry(0.068, 0.14, 8, 12))
    const leg = new THREE.Mesh(legGeo, useDarkPaw ? darkMat : furMat)
    leg.position.y = -0.09
    leg.castShadow = true
    pivot.add(leg)

    const pawGeo = reg(new THREE.SphereGeometry(0.072, 10, 10))
    pawGeo.scale(1.0, 0.68, 1.22)
    const paw = new THREE.Mesh(
      pawGeo,
      spec.whitePaws ? creamMat : useDarkPaw ? darkMat : furMat,
    )
    paw.position.set(0, -0.2, 0.022)
    pivot.add(paw)

    bodyRig.add(pivot)
    return pivot
  }

  const darkLegs = spec.species === 'raccoon' || spec.species === 'fox'
  const legSpreadX = isBunny ? 0.14 : 0.155
  const legFrontZ = isBunny ? 0.14 : 0.21
  const legBackZ = isBunny ? -0.15 : -0.22

  const frontLeft = makePawLeg(-legSpreadX, legFrontZ, darkLegs)
  const frontRight = makePawLeg(legSpreadX, legFrontZ, darkLegs)
  const backLeft = makePawLeg(-legSpreadX, legBackZ, darkLegs)
  const backRight = makePawLeg(legSpreadX, legBackZ, darkLegs)

  if (isBunny) {
    const torsoGeo = reg(new THREE.SphereGeometry(0.26, 20, 16))
    torsoGeo.scale(0.95, 1.12, 1.08)
    const torso = new THREE.Mesh(torsoGeo, furMat)
    torso.position.set(0, 0.39, -0.02)
    torso.rotation.x = -0.28
    torso.castShadow = true
    bodyRig.add(torso)
  } else {
    const bodyRadius = spec.species === 'raccoon' ? 0.235 : 0.205
    const bodyLen = spec.species === 'cat' ? 0.34 : 0.28
    const torsoGeo = reg(new THREE.CapsuleGeometry(bodyRadius, bodyLen, 12, 18))
    const torso = new THREE.Mesh(torsoGeo, furMat)
    torso.rotation.x = Math.PI * 0.5
    torso.position.set(0, 0.4, 0)
    torso.castShadow = true
    bodyRig.add(torso)

    const chestGeo = reg(new THREE.SphereGeometry(bodyRadius * 0.88, 14, 12))
    chestGeo.scale(0.9, 0.94, 0.78)
    const chest = new THREE.Mesh(chestGeo, creamMat)
    chest.position.set(0, 0.41, bodyLen * 0.52)
    bodyRig.add(chest)

    if (spec.species === 'cat' && spec.saddle) {
      const saddleMat = makeMat(spec.saddle, 0.82, 0.03)
      const saddleGeo = reg(new THREE.SphereGeometry(0.212, 16, 12))
      saddleGeo.scale(0.96, 0.72, 1.18)
      const saddle = new THREE.Mesh(saddleGeo, saddleMat)
      saddle.position.set(0, 0.47, -0.03)
      bodyRig.add(saddle)
    }
  }

  const neckPos = isBunny ? [0, 0.58, 0.1] : [0, 0.51, 0.22]
  const collarGeo = reg(new THREE.TorusGeometry(isBunny ? 0.17 : 0.185, 0.042, 10, 20))
  const collar = new THREE.Mesh(collarGeo, accentMat)
  collar.position.set(neckPos[0], neckPos[1], neckPos[2])
  collar.rotation.x = Math.PI * 0.5 + (isBunny ? 0.15 : 0.38)
  bodyRig.add(collar)

  const headPivot = new THREE.Group()
  headPivot.position.set(0, isBunny ? 0.74 : 0.67, isBunny ? 0.12 : 0.27)
  bodyRig.add(headPivot)

  const headColorMat =
    spec.species === 'cat' && spec.saddle ? makeMat(spec.saddle, 0.82, 0.03) : furMat
  const headGeo = reg(new THREE.SphereGeometry(0.225, 20, 16))
  headGeo.scale(1.06, 0.96, 0.98)
  const head = new THREE.Mesh(headGeo, headColorMat)
  head.castShadow = true
  headPivot.add(head)

  const snoutLen = spec.species === 'fox' ? 1.32 : spec.species === 'bunny' ? 0.78 : 1.05
  const snoutGeo = reg(new THREE.SphereGeometry(0.095, 14, 10))
  snoutGeo.scale(0.95, 0.78, snoutLen)
  const snout = new THREE.Mesh(snoutGeo, creamMat)
  snout.position.set(0, -0.045, 0.19)
  headPivot.add(snout)

  ;[-1, 1].forEach((side) => {
    const eyeGeo = reg(new THREE.SphereGeometry(0.026, 8, 8))
    const eye = new THREE.Mesh(eyeGeo, darkMat)
    eye.position.set(side * 0.092, 0.028, 0.195)
    headPivot.add(eye)
  })

  const leftEarPivot = new THREE.Group()
  const rightEarPivot = new THREE.Group()
  headPivot.add(leftEarPivot, rightEarPivot)

  if (isBunny) {
    ;[-1, 1].forEach((side) => {
      const ep = side < 0 ? leftEarPivot : rightEarPivot
      ep.position.set(side * 0.095, 0.18, -0.02)
      ep.rotation.z = side * -0.18
      const earGeo = reg(new THREE.CapsuleGeometry(0.056, 0.3, 8, 12))
      earGeo.scale(1.0, 1.0, 0.58)
      const ear = new THREE.Mesh(earGeo, furMat)
      ear.position.y = 0.18
      ep.add(ear)
      const innerGeo = reg(new THREE.CapsuleGeometry(0.032, 0.2, 6, 8))
      const inner = new THREE.Mesh(innerGeo, innerEarMat)
      inner.position.set(0, 0.17, 0.02)
      ep.add(inner)
    })
  } else {
    const earHeight = spec.species === 'fox' ? 0.22 : spec.species === 'raccoon' ? 0.14 : 0.18
    const earRadius = spec.species === 'raccoon' ? 0.078 : 0.072
    ;[-1, 1].forEach((side) => {
      const ep = side < 0 ? leftEarPivot : rightEarPivot
      ep.position.set(side * 0.135, 0.165, -0.01)
      ep.rotation.z = side * -0.28
      const earGeo = reg(
        spec.species === 'raccoon'
          ? new THREE.SphereGeometry(earRadius, 12, 10)
          : new THREE.ConeGeometry(earRadius, earHeight, 14),
      )
      const ear = new THREE.Mesh(earGeo, spec.species === 'fox' ? darkMat : headColorMat)
      ear.position.y = earHeight * 0.42
      ep.add(ear)
    })
  }

  const tailPivot = new THREE.Group()
  tailPivot.position.set(0, isBunny ? 0.28 : 0.44, isBunny ? -0.24 : -0.28)
  bodyRig.add(tailPivot)

  if (spec.species === 'raccoon') {
    const stripeHolder = new THREE.Group()
    stripeHolder.rotation.x = -0.82
    tailPivot.add(stripeHolder)
    for (let i = 0; i < 5; i += 1) {
      const t = i / 4
      const r = 0.088 + Math.sin(t * Math.PI) * 0.048
      const segGeo = reg(new THREE.SphereGeometry(r, 12, 10))
      const seg = new THREE.Mesh(segGeo, i % 2 === 0 ? darkMat : creamMat)
      seg.position.set(0, 0.08 + i * 0.095, -i * 0.02)
      stripeHolder.add(seg)
    }
  } else if (spec.species === 'fox') {
    const brush = new THREE.Group()
    brush.rotation.x = -0.92
    tailPivot.add(brush)
    const mainTailGeo = reg(new THREE.CapsuleGeometry(0.115, 0.26, 8, 12))
    const mainTail = new THREE.Mesh(mainTailGeo, furMat)
    mainTail.position.set(0, 0.2, 0)
    brush.add(mainTail)
    const tipGeo = reg(new THREE.ConeGeometry(0.112, 0.22, 12))
    const tip = new THREE.Mesh(tipGeo, creamMat)
    tip.position.set(0, 0.41, 0)
    brush.add(tip)
  } else if (spec.species === 'shiba') {
    const curlGeo = reg(new THREE.TorusGeometry(0.092, 0.048, 8, 16, Math.PI * 1.45))
    const curl = new THREE.Mesh(curlGeo, furMat)
    curl.position.set(0, 0.11, -0.02)
    curl.rotation.y = Math.PI * 0.5
    tailPivot.add(curl)
  } else if (spec.species === 'cat') {
    const catTailMat = spec.saddle ? makeMat(spec.saddle, 0.82, 0.03) : furMat
    for (let i = 0; i < 5; i += 1) {
      const segGeo = reg(new THREE.SphereGeometry(0.046, 10, 8))
      const seg = new THREE.Mesh(segGeo, i === 4 ? creamMat : catTailMat)
      seg.position.set(0, 0.06 + i * 0.085, -0.03 - Math.sin(i * 0.65) * 0.05)
      tailPivot.add(seg)
    }
  } else {
    const puffGeo = reg(new THREE.SphereGeometry(0.095, 12, 10))
    const puff = new THREE.Mesh(puffGeo, creamMat)
    tailPivot.add(puff)
  }

  root.scale.setScalar(spec.scale || 0.55)

  return {
    group: root,
    bodyRig,
    frontLeft,
    frontRight,
    backLeft,
    backRight,
    headPivot,
    tailPivot,
    spec,
  }
}

export default function OpeningMotion({
  copy,
  paused = false,
  onOpeningPrewarmed,
  onPortalOpen,
  onComplete,
}) {
  const stageRef = useRef(null)
  const webglWrapRef = useRef(null)
  const hudRef = useRef(null)
  const wakePlayRef = useRef(null)
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  const speedRef = useRef(1)
  const portalNotifiedRef = useRef(false)
  const completedRef = useRef(false)

  const callbacksRef = useRef({ onOpeningPrewarmed, onPortalOpen, onComplete })
  callbacksRef.current = { onOpeningPrewarmed, onPortalOpen, onComplete }

  useEffect(() => {
    if (!paused) {
      wakePlayRef.current?.()
    }
  }, [paused])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      callbacksRef.current.onOpeningPrewarmed?.()
      callbacksRef.current.onPortalOpen?.()
      callbacksRef.current.onComplete?.()
      return undefined
    }

    const stage = stageRef.current
    const wrap = webglWrapRef.current
    if (!stage || !wrap) return undefined

    let width = window.innerWidth
    let height = window.innerHeight
    const isMobile = width <= 820 || window.matchMedia('(pointer: coarse)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.18 : 1.35)

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      callbacksRef.current.onOpeningPrewarmed?.()
      callbacksRef.current.onPortalOpen?.()
      callbacksRef.current.onComplete?.()
      return undefined
    }

    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = isMobile ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap
    wrap.appendChild(renderer.domElement)
    wrap.style.opacity = '1'

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#02040a')
    scene.fog = new THREE.FogExp2('#02040a', 0.008)

    const camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 320)
    camera.position.set(0, 9.2, 12.0)
    camera.lookAt(0, 0.25, 0.1)

    const trackedDisposables = []
    const reg = (item) => {
      trackedDisposables.push(item)
      return item
    }

    scene.add(new THREE.HemisphereLight('#cfe0ff', '#161422', 1.15))

    const keyLight = new THREE.DirectionalLight('#fff2dc', 2.45)
    keyLight.position.set(6.4, 14.5, -1.8)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.width = isMobile ? 512 : 1024
    keyLight.shadow.mapSize.height = isMobile ? 512 : 1024
    keyLight.shadow.camera.near = 2
    keyLight.shadow.camera.far = 38
    const shadowBound = 8.5
    keyLight.shadow.camera.left = -shadowBound
    keyLight.shadow.camera.right = shadowBound
    keyLight.shadow.camera.top = shadowBound
    keyLight.shadow.camera.bottom = -shadowBound
    keyLight.shadow.bias = -0.0006
    keyLight.shadow.radius = 4.0
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight('#7db4ff', 0.85)
    rimLight.position.set(-7.5, 6.0, 4.0)
    scene.add(rimLight)

    // -------------------------------------------------------------------------
    // STARPORT GALLERY GROUP
    // -------------------------------------------------------------------------
    const starportGroup = new THREE.Group()
    scene.add(starportGroup)

    const maxAniso = renderer.capabilities.getMaxAnisotropy()
    const floorColorTex = reg(buildFloorTextures(maxAniso))
    const inscriptionTextures = buildInscriptionTextures('SketchySaturn92', maxAniso)
    reg(inscriptionTextures.colorTex)
    reg(inscriptionTextures.emissiveTex)

    const floorGeo = reg(new THREE.PlaneGeometry(36, 36))
    const floorMat = reg(
      new THREE.MeshStandardMaterial({
        map: floorColorTex,
        roughness: 0.88,
        metalness: 0.05,
        transparent: true,
        opacity: 1,
      }),
    )
    const floorMesh = new THREE.Mesh(floorGeo, floorMat)
    floorMesh.rotation.x = -Math.PI * 0.5
    floorMesh.receiveShadow = true
    starportGroup.add(floorMesh)

    const inlayGeo = reg(new THREE.PlaneGeometry(6.8, 3.4))
    const inlayMat = reg(
      new THREE.MeshStandardMaterial({
        map: inscriptionTextures.colorTex,
        emissiveMap: inscriptionTextures.emissiveTex,
        emissive: new THREE.Color('#f5dfb8'),
        emissiveIntensity: 0.28,
        transparent: true,
        opacity: 1,
        roughness: 0.62,
        metalness: 0.18,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    )
    const inlayMesh = new THREE.Mesh(inlayGeo, inlayMat)
    inlayMesh.rotation.x = -Math.PI * 0.5
    inlayMesh.position.set(0, 0.012, 0.25)
    inlayMesh.receiveShadow = false
    starportGroup.add(inlayMesh)

    // -------------------------------------------------------------------------
    // WIDE SPACECRAFT SHADOW + WIDE UFO TRACTOR BEAM FOR SIMULTANEOUS UPLIFT!
    // ("开头小动物不需要去排好队，可以零散在各个地方，可以同时去吸收几个一起上去")
    // -------------------------------------------------------------------------
    const BEAM_GROUND_X = 0.0
    const BEAM_GROUND_Z = 0.25
    const SHIP_HOVER_X = 0.0
    const SHIP_HOVER_Y = 3.85
    const SHIP_HOVER_Z = 0.38
    const SHIP_HOVER_YAW = 0.14
    const SHIP_SCALE = 1.44


    const tractorBeamGroup = new THREE.Group()
    tractorBeamGroup.position.set(BEAM_GROUND_X, 0, BEAM_GROUND_Z)
    tractorBeamGroup.visible = false
    starportGroup.add(tractorBeamGroup)

    const beamTex = reg(buildTractorBeamConeTexture())
    const BEAM_HEIGHT = 3.52

    // Wide UFO light cone spanning all scattered animals at once!
    const outerConeGeo = reg(new THREE.CylinderGeometry(0.36, 2.35, BEAM_HEIGHT, 48, 1, true))
    outerConeGeo.translate(0, BEAM_HEIGHT * 0.5, 0)
    const outerConeMat = reg(
      new THREE.MeshBasicMaterial({
        map: beamTex,
        color: '#a8ecff',
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    const outerConeMesh = new THREE.Mesh(outerConeGeo, outerConeMat)
    tractorBeamGroup.add(outerConeMesh)

    const innerConeGeo = reg(new THREE.CylinderGeometry(0.18, 1.35, BEAM_HEIGHT, 36, 1, true))
    innerConeGeo.translate(0, BEAM_HEIGHT * 0.5, 0)
    const innerConeMat = reg(
      new THREE.MeshBasicMaterial({
        map: beamTex,
        color: '#fff6dc',
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    const innerConeMesh = new THREE.Mesh(innerConeGeo, innerConeMat)
    tractorBeamGroup.add(innerConeMesh)

    const spotPoolTex = reg(buildGroundSpotlightTexture())
    const spotPoolMat = reg(
      new THREE.MeshBasicMaterial({
        map: spotPoolTex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    const spotPoolMesh = new THREE.Mesh(reg(new THREE.PlaneGeometry(5.2, 5.2)), spotPoolMat)
    spotPoolMesh.rotation.x = -Math.PI * 0.5
    spotPoolMesh.position.y = 0.024
    tractorBeamGroup.add(spotPoolMesh)

    const moteCount = 64
    const motePos = new Float32Array(moteCount * 3)
    const moteSeeds = new Float32Array(moteCount * 3)
    for (let i = 0; i < moteCount; i += 1) {
      moteSeeds[i * 3] = Math.random() * Math.PI * 2
      moteSeeds[i * 3 + 1] = 0.12 + Math.random() * 0.84
      moteSeeds[i * 3 + 2] = Math.random()
    }
    const moteGeo = reg(new THREE.BufferGeometry())
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3))
    const moteMat = reg(
      new THREE.PointsMaterial({
        color: '#dffaff',
        size: 0.065,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    const motePoints = new THREE.Points(moteGeo, moteMat)
    tractorBeamGroup.add(motePoints)

    // Keep beamPointLight permanently visible directly on scene (intensity = 0 when idle)
    // so toggling tractorBeamGroup.visible NEVER changes NUM_POINT_LIGHTS or recompiles shaders!
    const beamPointLight = new THREE.PointLight('#9eeeff', 0, 10.0)
    beamPointLight.position.set(BEAM_GROUND_X, 1.5, BEAM_GROUND_Z)
    scene.add(beamPointLight)

    // -------------------------------------------------------------------------
    // FULL SOLAR SYSTEM PLANAR ORRERY
    // -------------------------------------------------------------------------
    const CHART_BASE_Y = 32.0
    const CHART_BASE_Z = -18.0
    const chartStageOrigin = new THREE.Vector3(0, CHART_BASE_Y, CHART_BASE_Z)
    const solarSystemStage = new THREE.Group()
    solarSystemStage.position.copy(chartStageOrigin)
    solarSystemStage.visible = false
    scene.add(solarSystemStage)

    const starfield = createRealisticStarfield(reg, {
      count: 7200,
      zMin: -130,
      zMax: 85,
      spreadX: 195,
      spreadY: 120,
      pixelRatio: dpr,
    })
    starfield.material.uniforms.uOpacity.value = 0
    solarSystemStage.add(starfield.points)

    // Build the full 10-planet Orrery immediately behind the black preloader
    // with solarLight attached directly to scene -> ZERO mid-animation shader recompiles!
    const fullOrrery = buildFullSolarSystemOrrery(reg, maxAniso, {}, scene, chartStageOrigin)
    solarSystemStage.add(fullOrrery.group)
    preloadPrimaryPlanetTextures()
    const ensureFullOrrery = () => fullOrrery

    const starship = createHeroSpacecraft(trackedDisposables, { lightParent: scene })
    starship.group.scale.setScalar(SHIP_SCALE)
    starship.group.visible = false
    scene.add(starship.group)

    // Animals start right outside the viewport edges on all sides and walk/trot
    // onto the floor AFTER "SketchySaturn92" has been revealed solo!
    const animalSpecs = [
      {
        species: 'raccoon',
        startX: 8.4,
        startZ: 2.1,
        roamX: 1.05,
        roamZ: 0.65,
        entryDelay: 0.0,
        liftDelay: 0.0,
        strideFreq: 9.6,
        strideAmp: 0.45,
        tailFreq: 6.2,
        tailAmp: 0.28,
        phaseOffset: 0.1,
        fur: '#948b87',
        cream: '#f6f0e6',
        dark: '#2b262c',
        accent: '#84b0f6',
        scale: 0.55,
      },
      {
        species: 'shiba',
        startX: -1.15,
        startZ: 5.55,
        roamX: -0.18,
        roamZ: 1.25,
        entryDelay: 0.015,
        liftDelay: 0.022,
        strideFreq: 10.2,
        strideAmp: 0.46,
        tailFreq: 9.4,
        tailAmp: 0.32,
        phaseOffset: 1.1,
        fur: '#dfa25f',
        cream: '#f7f0e4',
        accent: '#d9725b',
        whitePaws: true,
        scale: 0.53,
      },
      {
        species: 'bunny',
        startX: -8.4,
        startZ: 2.1,
        roamX: -1.18,
        roamZ: 0.72,
        entryDelay: 0.008,
        liftDelay: 0.01,
        strideFreq: 9.0,
        strideAmp: 0.4,
        tailFreq: 6.0,
        tailAmp: 0.16,
        phaseOffset: 2.0,
        fur: '#f3ebe0',
        cream: '#fbf7f0',
        innerEar: '#e4b3ac',
        accent: '#75b0e8',
        scale: 0.53,
      },
      {
        species: 'cat',
        startX: -9.4,
        startZ: -1.55,
        roamX: -0.92,
        roamZ: -0.32,
        entryDelay: 0.026,
        liftDelay: 0.036,
        strideFreq: 9.4,
        strideAmp: 0.42,
        tailFreq: 3.8,
        tailAmp: 0.34,
        phaseOffset: 0.8,
        fur: '#e4e6ee',
        saddle: '#6d7591',
        cream: '#f8f5ef',
        accent: '#e5c99b',
        whitePaws: true,
        scale: 0.52,
      },
      {
        species: 'fox',
        startX: 9.4,
        startZ: -1.45,
        roamX: 0.88,
        roamZ: -0.24,
        entryDelay: 0.02,
        liftDelay: 0.028,
        strideFreq: 9.8,
        strideAmp: 0.44,
        tailFreq: 4.8,
        tailAmp: 0.26,
        phaseOffset: 2.7,
        fur: '#d87745',
        cream: '#f7f1ea',
        dark: '#262126',
        accent: '#8ee8c8',
        scale: 0.53,
      },
    ]

    const animals = animalSpecs.map((spec) => {
      const a = createClayAnimal(spec, trackedDisposables)
      a.group.position.set(spec.startX, 0, spec.startZ)
      a.group.visible = false
      starportGroup.add(a.group)
      return a
    })

    const updateResponsiveLayout = () => {
      const aspect = width / Math.max(1, height)
      const inlayScale = aspect < 1 ? Math.min(1, Math.max(0.56, aspect * 1.18)) : 1
      inlayMesh.scale.setScalar(inlayScale)
    }
    updateResponsiveLayout()

    const handleResize = () => {
      width = window.innerWidth
      height = window.innerHeight
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      updateResponsiveLayout()
    }
    window.addEventListener('resize', handleResize)

    let rafId = 0
    let lastTime = performance.now()
    let elapsed = 0
    let passthroughApplied = false
    const tmpPos = new THREE.Vector3()
    const earthWorldPos = new THREE.Vector3()
    const marsWorldPos = new THREE.Vector3()
    const depP0 = new THREE.Vector3()
    const depMid = new THREE.Vector3()
    const depCtrl = new THREE.Vector3()
    const depP2 = new THREE.Vector3()
    const depPt = new THREE.Vector3()
    const depAhead = new THREE.Vector3()
    const sampleQuadCurve = (t, out) => {
      const inv = 1 - t
      const w0 = inv * inv
      const w1 = 2 * inv * t
      const w2 = t * t
      return out.set(
        w0 * depP0.x + w1 * depCtrl.x + w2 * depP2.x,
        w0 * depP0.y + w1 * depCtrl.y + w2 * depP2.y,
        w0 * depP0.z + w1 * depCtrl.z + w2 * depP2.z,
      )
    }

    const renderFrame = (now) => {
      const dt = Math.min(50, Math.max(0, now - lastTime))
      lastTime = now
      elapsed += dt * speedRef.current

      const p = clamp(elapsed / TOTAL_DURATION_MS, 0, 1)
      const timeSec = elapsed * 0.001

      // Wake the pre-warmed GalacticMainStage early (p = 0.855) so BOTH scenes glide
      // in sync during the cinematic cross-dissolve — ZERO frame hitch or sudden snap!
      if (!portalNotifiedRef.current && p >= 0.855) {
        portalNotifiedRef.current = true
        callbacksRef.current.onPortalOpen?.()
      }

      if (!passthroughApplied && p >= 0.92) {
        passthroughApplied = true
        stage.classList.add('is-passthrough')
      }

      // Solar System Planar Map reveals at p = 0.60..0.95, dissolving gracefully as camera dives into deep space
      const chartReveal = easeOutCubic(phase(p, 0.6, 0.69))
      const handoffFade = 1 - easeInOutCubic(phase(p, 0.87, 0.955))
      solarSystemStage.visible = chartReveal > 0.01 && handoffFade > 0.01
      if (p >= 0.52 || solarSystemStage.visible) {
        const orrery = ensureFullOrrery()
        if (solarSystemStage.visible) {
          starfield.material.uniforms.uTime.value = timeSec
          starfield.material.uniforms.uOpacity.value = chartReveal * handoffFade
          orrery.update(timeSec, chartReveal * handoffFade)
        } else {
          starfield.material.uniforms.uOpacity.value = 0
          orrery.update(timeSec, 0)
        }
        orrery.getPlanetWorldPos('earth', earthWorldPos)
        orrery.getPlanetWorldPos('mars', marsWorldPos)
      }

      // -----------------------------------------------------------------------
      // SPACECRAFT HOVER & SLOW, SERENE PLANAR SOLAR SYSTEM GLIDE
      // Act 1 (p = 0.00..0.13): Solo reveal of "SketchySaturn92"
      // Act 2 (p = 0.13..0.35): Animals walk in from screen/map edges
      // Act 3 (p = 0.24..0.61): Starship descends & lifts all animals together
      // Act 4 (p = 0.61..1.00): Liftoff & solar system chart glide into space
      // -----------------------------------------------------------------------
      const hoverArrive = easeOutQuart(phase(p, 0.23, 0.36))
      const liftoffClimb = easeInOutCubic(phase(p, 0.6, 0.68))
      const chartCruise = easeInOutCubic(phase(p, 0.67, 0.99))
      const hoverBob = Math.sin(timeSec * 2.5) * 0.075 * (1 - liftoffClimb)

      let currentBellyY = SHIP_HOVER_Y + hoverBob - 0.32

      if (p < 0.67) {
        starship.group.visible = p >= 0.22
        const shipX =
          lerp(5.6, SHIP_HOVER_X, hoverArrive) + liftoffClimb * (earthWorldPos.x - SHIP_HOVER_X)
        const shipY =
          lerp(9.6, SHIP_HOVER_Y + hoverBob, hoverArrive) +
          liftoffClimb * (earthWorldPos.y + 0.42 - (SHIP_HOVER_Y + hoverBob))
        const shipZ =
          lerp(-5.4, SHIP_HOVER_Z, hoverArrive) +
          liftoffClimb * (earthWorldPos.z - 0.5 - SHIP_HOVER_Z)

        currentBellyY = shipY - 0.32
        starship.group.position.set(shipX, shipY, shipZ)

        const bankRoll = (1 - hoverArrive) * 0.2 + Math.sin(timeSec * 1.9) * 0.025 * (1 - liftoffClimb)
        const pitch = liftoffClimb * 0.3
        starship.group.rotation.set(pitch, SHIP_HOVER_YAW * (1 - liftoffClimb), bankRoll)
        starship.group.scale.setScalar(lerp(SHIP_SCALE, 0.42, liftoffClimb))

      } else {
        // Gentle, unhurried glide outward from Earth partway toward Mars (~3.5x slower!)
        // Zero per-frame heap allocations on mobile GPUs!
        starship.group.visible = true
        depP0.set(earthWorldPos.x, earthWorldPos.y + 0.36, earthWorldPos.z)
        depP2.copy(earthWorldPos).lerp(marsWorldPos, 0.62)
        depP2.x += 0.4
        depP2.y += 0.42
        depP2.z -= 0.5
        depMid.copy(earthWorldPos).lerp(depP2, 0.48)
        depMid.x += 0.25
        depMid.y += 0.4
        depMid.z -= 0.25
        depCtrl.set(
          2 * depMid.x - 0.5 * (depP0.x + depP2.x),
          2 * depMid.y - 0.5 * (depP0.y + depP2.y),
          2 * depMid.z - 0.5 * (depP0.z + depP2.z),
        )
        const uDep = clamp(chartCruise * 0.85, 0, 0.96)
        sampleQuadCurve(uDep, depPt)
        sampleQuadCurve(Math.min(0.99, uDep + 0.03), depAhead)

        const alignSpace = easeInOutCubic(phase(p, 0.85, 0.985))
        starship.group.position.copy(depPt)
        // Smoothly align nose from outward Mars trajectory toward deep-space -Z cruise heading
        const lookX = lerp(2 * depPt.x - depAhead.x, depPt.x, alignSpace)
        const lookY = lerp(2 * depPt.y - depAhead.y, depPt.y + 0.04, alignSpace)
        const lookZ = lerp(2 * depPt.z - depAhead.z, depPt.z + 2.0, alignSpace)
        starship.group.lookAt(lookX, lookY, lookZ)
        // Match GalacticMainStage ship scale (0.58) smoothly during the dive
        starship.group.scale.setScalar(lerp(0.42, 0.58, alignSpace))
      }

      // Wide UFO Tractor Beam (active p = 0.34 .. 0.61)
      const beamPower =
        easeOutCubic(phase(p, 0.34, 0.39)) * (1 - easeInOutCubic(phase(p, 0.57, 0.62)))
      tractorBeamGroup.visible = beamPower > 0.01
      starship.setTractorEmitter(beamPower * 1.2)

      if (tractorBeamGroup.visible) {
        const beamHScale = Math.max(0.2, currentBellyY / BEAM_HEIGHT)
        outerConeMesh.scale.set(1, beamHScale, 1)
        innerConeMesh.scale.set(1, beamHScale, 1)
        beamTex.offset.x = (timeSec * 0.12) % 1

        outerConeMat.opacity = beamPower * 0.44
        innerConeMat.opacity = beamPower * 0.56
        spotPoolMat.opacity = beamPower * 0.82
        spotPoolMesh.scale.setScalar(0.95 + Math.sin(timeSec * 4.0) * 0.04)
        beamPointLight.intensity = beamPower * 4.8

        const posAttr = moteGeo.attributes.position
        for (let i = 0; i < moteCount; i += 1) {
          const ang = moteSeeds[i * 3] + timeSec * 1.4
          const radFrac = moteSeeds[i * 3 + 1]
          const uY = (moteSeeds[i * 3 + 2] + timeSec * 0.42) % 1
          const rAtY = lerp(2.1, 0.3, uY) * radFrac
          posAttr.setXYZ(
            i,
            Math.cos(ang) * rAtY,
            0.06 + uY * currentBellyY,
            Math.sin(ang) * rAtY,
          )
        }
        posAttr.needsUpdate = true
        moteMat.opacity = beamPower * 0.82
      } else {
        beamPointLight.intensity = 0
      }

      const throttle =
        p < 0.22
          ? 0
          : p < 0.36
            ? 0.32 * (1 - hoverArrive * 0.72)
            : p < 0.6
              ? 0.08
              : 0.34 + easeOutCubic(phase(p, 0.6, 0.73)) * 0.62 + easeInOutCubic(phase(p, 0.82, 0.96)) * 0.52
      starship.setThrottle(throttle, timeSec)

      // Solo reveal of SketchySaturn92 first (p = 0.00..0.11), then fade out on liftoff
      const floorIntro = easeOutCubic(phase(p, 0.0, 0.07))
      const inlayIntro = easeOutCubic(phase(p, 0.015, 0.105))
      const galleryFade = 1 - easeInOutCubic(phase(p, 0.61, 0.68))
      starportGroup.visible = galleryFade > 0.01
      // Skip 1024x1024 shadow-map depth passes once in outer space (keeping shadowMap.enabled
      // constant so WebGL shaders NEVER recompile!)
      renderer.shadowMap.autoUpdate = starportGroup.visible
      floorMat.opacity = floorIntro * galleryFade
      inlayMat.opacity = inlayIntro * galleryFade
      inlayMat.emissiveIntensity = (0.28 + 0.14 * Math.sin(phase(p, 0.02, 0.14) * Math.PI)) * inlayIntro + beamPower * 0.55

      // -----------------------------------------------------------------------
      // ANIMALS WALK IN FROM SCREEN EDGES AFTER SketchySaturn92 REVEAL!
      // -----------------------------------------------------------------------
      animals.forEach((a, idx) => {
        const { spec } = a
        const walkStart = 0.125 + (spec.entryDelay || 0)
        const walkEnd = 0.34
        if (p < walkStart) {
          a.group.visible = false
          return
        }

        const roamProg = easeOutCubic(phase(p, walkStart, walkEnd))

        // All 5 animals float upward together during p = 0.37 .. 0.59 with slight natural stagger!
        const liftStart = 0.37 + spec.liftDelay
        const liftEnd = liftStart + 0.19
        const liftProg = clamp((p - liftStart) / (liftEnd - liftStart), 0, 1)

        if (liftProg >= 1) {
          a.group.visible = false
          return
        }

        a.group.visible = starportGroup.visible
        const groundX = lerp(spec.startX, spec.roamX, roamProg)
        const groundZ = lerp(spec.startZ, spec.roamZ, roamProg)

        let isWalking = p >= walkStart && p < walkEnd + 0.005
        let isLevitating = liftProg > 0.001
        let liftU = easeInOutCubic(liftProg)
        let curScale = spec.scale

        if (!isLevitating) {
          tmpPos.set(groundX, 0, groundZ)
          const dx = spec.roamX - spec.startX
          const dz = spec.roamZ - spec.startZ
          if (dx * dx + dz * dz > 0.001) {
            a.group.rotation.y = Math.atan2(dx, dz)
          }
          a.bodyRig.rotation.set(0, 0, 0)
          a.headPivot.rotation.x = -0.35 * hoverArrive
        } else {
          // Converge smoothly from each scattered spot upward along the wide light cone into SS-92's belly!
          const converge = Math.pow(liftU, 1.35)
          const sway = Math.sin(liftU * Math.PI * 2.0 + idx * 1.4) * 0.08 * (1 - liftU)
          tmpPos.set(
            lerp(groundX, BEAM_GROUND_X, converge) + sway,
            liftU * (currentBellyY - 0.04),
            lerp(groundZ, BEAM_GROUND_Z, converge),
          )
          a.group.rotation.y += 0.026
          a.bodyRig.rotation.x = -0.18 * Math.sin(liftU * Math.PI)
          a.bodyRig.rotation.z = Math.sin(liftU * Math.PI * 2.0 + idx) * 0.14
          a.headPivot.rotation.x = -0.42
          if (liftU > 0.65) {
            curScale = lerp(spec.scale, spec.scale * 0.12, easeInOutCubic((liftU - 0.65) / 0.35))
          }
        }

        a.group.scale.setScalar(curScale)

        const cycle = timeSec * spec.strideFreq + spec.phaseOffset
        const swing = isWalking
          ? Math.sin(cycle) * spec.strideAmp
          : isLevitating
            ? Math.sin(timeSec * 5.0 + idx) * 0.22
            : 0
        const trotBob = isWalking ? Math.abs(Math.sin(cycle)) * 0.025 : 0

        a.group.position.set(tmpPos.x, tmpPos.y + trotBob, tmpPos.z)
        a.frontLeft.rotation.x = isLevitating ? 0.28 + swing : swing
        a.backRight.rotation.x = isLevitating ? 0.24 - swing : swing
        a.frontRight.rotation.x = isLevitating ? 0.28 - swing : -swing
        a.backLeft.rotation.x = isLevitating ? 0.24 + swing : -swing
        a.tailPivot.rotation.y = Math.sin(timeSec * spec.tailFreq + spec.phaseOffset) * spec.tailAmp
      })

      // -----------------------------------------------------------------------
      // CAMERA CHOREOGRAPHY (Continuous Cinematic Dive + Dynamic FOV Glide)
      // -----------------------------------------------------------------------
      const beamCam = easeInOutCubic(phase(p, 0.26, 0.42))
      const mapCam = easeInOutCubic(phase(p, 0.61, 0.73))
      // Continuous swooping dive from planar solar map directly behind SS-92 (no mid-air hard stop!)
      const diveRaw = phase(p, 0.80, 0.99)
      const diveToShip = diveRaw < 0.5
        ? 8 * diveRaw * diveRaw * diveRaw * diveRaw
        : 1 - Math.pow(-2 * diveRaw + 2, 4) / 2
      const fovBoost = easeInOutCubic(phase(p, 0.83, 0.985))
      const targetFov = 44 + fovBoost * 14.0
      if (Math.abs(camera.fov - targetFov) > 0.04) {
        camera.fov = targetFov
        camera.updateProjectionMatrix()
      }

      const aspect = width / Math.max(1, height)
      const galAspectZoom =
        aspect < 1 ? Math.min(1.62, Math.max(1.25, 0.92 / Math.max(0.45, aspect))) : width < 900 ? 1.22 : 1.0
      const chartAspectZoom =
        aspect < 1 ? Math.min(1.48, Math.max(1.22, 0.85 / Math.max(0.45, aspect))) : width < 900 ? 1.22 : 1.0

      const galCamX = lerp(0, -2.2, beamCam)
      const galCamY = lerp(9.2, 4.6, beamCam) * galAspectZoom
      const galCamZ = lerp(12.2, 10.2, beamCam) * galAspectZoom

      const galLookX = lerp(0, -0.1, beamCam)
      const galLookY = lerp(0.25, 1.65, beamCam)
      const galLookZ = lerp(0.1, 0.25, beamCam)

      const shipWorld = starship.group.position
      const chartCamX = lerp(0, shipWorld.x * 0.85, diveToShip)
      const chartCamY = lerp(CHART_BASE_Y + 52.0 * chartAspectZoom, shipWorld.y + 2.35, diveToShip)
      const chartCamZ = lerp(CHART_BASE_Z + 24.0 * chartAspectZoom, shipWorld.z + 6.4, diveToShip)

      const chartLookX = lerp(0, shipWorld.x * 0.9, diveToShip)
      const chartLookY = lerp(CHART_BASE_Y, shipWorld.y + 0.22, diveToShip)
      const chartLookZ = lerp(CHART_BASE_Z - 1.5, shipWorld.z - 14.0, diveToShip)

      camera.position.set(
        lerp(galCamX, chartCamX, mapCam),
        lerp(galCamY, chartCamY, mapCam),
        lerp(galCamZ, chartCamZ, mapCam),
      )
      camera.lookAt(
        lerp(galLookX, chartLookX, mapCam),
        lerp(galLookY, chartLookY, mapCam),
        lerp(galLookZ, chartLookZ, mapCam),
      )

      renderer.render(scene, camera)

      // Long, silky cross-dissolve overlapping with GalacticMainStage's live momentum entry glide
      stage.style.opacity = String(1 - easeInOutCubic(phase(p, 0.885, 0.992)))
      if (hudRef.current) {
        hudRef.current.style.opacity = String(1 - easeOutCubic(phase(p, 0.84, 0.93)))
      }

      if (pausedRef.current) {
        return
      }
      if (p < 1) {
        rafId = window.requestAnimationFrame(renderFrame)
      } else if (!completedRef.current) {
        completedRef.current = true
        callbacksRef.current.onComplete?.()
      }
    }

    let disposed = false
    let loopStarted = false
    const startPlayback = () => {
      if (disposed || loopStarted || pausedRef.current) return
      loopStarted = true
      lastTime = performance.now()
      rafId = window.requestAnimationFrame(renderFrame)
    }
    wakePlayRef.current = startPlayback

    // Pre-compile & upload EVERY texture, shadow depth shader, and mesh group
    // (atelier, animals, descending starship, tractor beam, and full 10-planet Orrery)
    // into GPU VRAM across BOTH camera angles behind the #000000 boot loader!
    initAllPlanetTexturesOnRenderer(renderer)
    ;[
      floorColorTex,
      inscriptionTextures.colorTex,
      inscriptionTextures.emissiveTex,
      beamTex,
      spotPoolTex,
    ].forEach((tex) => {
      if (tex && typeof renderer.initTexture === 'function') {
        try {
          renderer.initTexture(tex)
        } catch {
          // ignore
        }
      }
    })

    const savedCulled = []
    scene.traverse((obj) => {
      if (obj.isMesh || obj.isPoints || obj.isLine) {
        savedCulled.push([obj, obj.frustumCulled])
        obj.frustumCulled = false
      }
    })
    starportGroup.visible = true
    animals.forEach((a, i) => {
      a.group.visible = true
      a.group.position.set((i - 2) * 0.7, 0, 0.4)
    })
    starship.group.visible = true
    starship.group.position.set(SHIP_HOVER_X, SHIP_HOVER_Y, SHIP_HOVER_Z)
    starship.setThrottle(0.5, 0)
    tractorBeamGroup.visible = true
    outerConeMat.opacity = 0.05
    innerConeMat.opacity = 0.05
    spotPoolMat.opacity = 0.05
    moteMat.opacity = 0.05
    beamPointLight.intensity = 1.2
    solarSystemStage.visible = true
    starfield.material.uniforms.uOpacity.value = 0.5
    fullOrrery.update(0, 1)

    let prewarmDone = false
    const finishPrewarm = () => {
      if (disposed || prewarmDone) return
      prewarmDone = true
      window.clearTimeout(prewarmGuard)
      try {
        initAllPlanetTexturesOnRenderer(renderer)
        // Pass 1: Hardware raster + shadow-map depth pass for starport, animals, descending ship & tractor beam
        renderer.shadowMap.autoUpdate = true
        renderer.shadowMap.needsUpdate = true
        camera.position.set(0, 6.8, 11.0)
        camera.lookAt(0, 1.2, 0.2)
        renderer.render(scene, camera)

        // Pass 2: Hardware raster for full outer-space Solar System Orrery & starfield
        camera.position.set(0, CHART_BASE_Y + 52.0, CHART_BASE_Z + 24.0)
        camera.lookAt(0, CHART_BASE_Y, CHART_BASE_Z - 1.5)
        renderer.render(scene, camera)
      } catch {
        // ignore prewarm render error
      }
      savedCulled.forEach(([obj, wasCulled]) => {
        obj.frustumCulled = wasCulled
      })
      outerConeMat.opacity = 0
      innerConeMat.opacity = 0
      spotPoolMat.opacity = 0
      moteMat.opacity = 0
      beamPointLight.intensity = 0
      starfield.material.uniforms.uOpacity.value = 0
      fullOrrery.update(0, 0)
      starship.setThrottle(0, 0)
      solarSystemStage.visible = false
      tractorBeamGroup.visible = false
      starship.group.visible = false
      animals.forEach((a) => {
        a.group.position.set(a.spec.startX, 0, a.spec.startZ)
        a.group.visible = false
      })
      // Render clean initial frame (p = 0)
      lastTime = performance.now()
      elapsed = 0
      const wasPaused = pausedRef.current
      pausedRef.current = true
      renderFrame(lastTime)
      pausedRef.current = wasPaused
      callbacksRef.current.onOpeningPrewarmed?.()
      if (!pausedRef.current) {
        startPlayback()
      }
    }

    const prewarmGuard = window.setTimeout(() => {
      if (!disposed && !prewarmDone) {
        try {
          renderer.compile(scene, camera)
        } catch {
          // ignore
        }
        finishPrewarm()
      }
    }, 1500)

    if (typeof renderer.compileAsync === 'function') {
      renderer.compileAsync(scene, camera).then(finishPrewarm).catch(finishPrewarm)
    } else {
      try {
        renderer.compile(scene, camera)
      } catch {
        // ignore
      }
      finishPrewarm()
    }

    return () => {
      disposed = true
      wakePlayRef.current = null
      window.cancelAnimationFrame(rafId)
      window.clearTimeout(prewarmGuard)
      window.removeEventListener('resize', handleResize)
      if (renderer.domElement.parentNode === wrap) {
        wrap.removeChild(renderer.domElement)
      }
      // Defer GPU buffer & context release slightly off the handoff frame so
      // GalacticMainStage's first animated frames stay 100% silky-smooth!
      window.setTimeout(() => {
        trackedDisposables.forEach((item) => {
          if (!item?.userData?.shared) item?.dispose?.()
        })
        renderer.dispose()
      }, 1200)
    }
  }, [])

  return (
    <div className="om-stage" ref={stageRef} aria-hidden="true">
      <div className="om-webgl-wrap" ref={webglWrapRef} />
      <div className="om-vignette" />

      <div className="om-hud" ref={hudRef} style={{ justifyContent: 'flex-end' }}>
        <button
          type="button"
          className="om-skip"
          onClick={() => {
            speedRef.current = 5.5
          }}
        >
          <span>{copy?.skipLabel}</span>
          <ArrowRight size={12} />
        </button>
      </div>
    </div>
  )
}
