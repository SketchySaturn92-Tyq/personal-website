import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { ArrowUpRight, Check, Copy, Gamepad2, Linkedin, Mail } from 'lucide-react'
import DecryptedText from './components/DecryptedText'
import { createHeroSpacecraft } from './HeroSpacecraft'
import {
  buildRealisticPlanetGroup,
  createRealisticStarfield,
  onPlanetTextureLoaded,
} from './RealisticCosmos'
import './NewWorldFinale.css'

const HANDWRITING_STAR_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const HANDWRITING_STAR_FRAG = /* glsl */ `
  uniform sampler2D uVideoTex;
  uniform float uReveal;
  uniform float uTime;
  uniform vec4 uDotInfo; // xy = exact UV center of 'better.' first dot, z = horizontal step, w = enabled
  varying vec2 vUv;

  void main() {
    // Wide border mask so right-side ellipsis dots are NEVER clipped!
    float edgeX = smoothstep(0.0, 0.012, vUv.x) * smoothstep(1.0, 0.992, vUv.x);
    float edgeY = smoothstep(0.0, 0.025, vUv.y) * smoothstep(1.0, 0.975, vUv.y);
    float borderMask = edgeX * edgeY;

    vec4 vid = texture2D(uVideoTex, vUv);
    float lum = max(vid.r, max(vid.g, vid.b));

    // Restore the 2nd & 3rd handwritten dots after "better." by cloning the user's real 1st dot stroke!
    if (uDotInfo.w > 0.5) {
      vec2 dot1Center = uDotInfo.xy;
      float stepU = uDotInfo.z;
      vec2 boxHalf = vec2(0.0062, 0.014);

      vec2 shift2 = vec2(stepU, 0.0008);
      vec2 src2 = vUv - shift2;
      if (abs(src2.x - dot1Center.x) < boxHalf.x && abs(src2.y - dot1Center.y) < boxHalf.y) {
        vec4 s2 = texture2D(uVideoTex, src2);
        lum = max(lum, max(s2.r, max(s2.g, s2.b)));
      }

      vec2 shift3 = vec2(stepU * 2.02, -0.0006);
      vec2 src3 = vUv - shift3;
      if (abs(src3.x - dot1Center.x) < boxHalf.x && abs(src3.y - dot1Center.y) < boxHalf.y) {
        vec4 s3 = texture2D(uVideoTex, src3);
        lum = max(lum, max(s3.r, max(s3.g, s3.b)));
      }
    }

    float halo = smoothstep(0.05, 0.42, lum);
    float core = smoothstep(0.26, 0.76, lum);

    float shimmer = 0.92 + 0.08 * sin(vUv.x * 48.0 + vUv.y * 32.0 + uTime * 2.2);
    vec3 auraCol = mix(vec3(0.68, 0.82, 1.0), vec3(0.95, 0.85, 0.68), vUv.y);
    vec3 inkCol = mix(auraCol, vec3(1.0, 0.99, 0.96), core) * shimmer;

    float alpha = clamp((halo * 0.55 + core * 0.68) * borderMask * uReveal, 0.0, 1.0);
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(inkCol, alpha);
  }
`

export default function NewWorldFinale({ copy, isExiting = false, onBackToGalaxy }) {
  const canvasWrapRef = useRef(null)
  const flashRef = useRef(null)
  const videoRef = useRef(null)
  const exitingRef = useRef(isExiting)
  exitingRef.current = isExiting
  const revealUniformRef = useRef({ value: 0 })
  const dotInfoUniformRef = useRef({ value: new THREE.Vector4(0.884, 0.592, 0.0135, 1.0) })

  const [stagePhase, setStagePhase] = useState('emerge')
  const [signatureFinished, setSignatureFinished] = useState(false)
  const [emailCopied, setEmailCopied] = useState(false)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        onBackToGalaxy?.()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onBackToGalaxy])

  // Defer video buffering & dot-probe until 2.4s AFTER mount so the Star Trek warp-in runs at a locked 60fps with ZERO media I/O hitch!
  useEffect(() => {
    let cancelled = false
    let probe = null

    const cleanupProbe = () => {
      if (!probe) return
      probe.removeAttribute('src')
      probe.load()
      probe = null
    }

    const deferTimer = window.setTimeout(() => {
      if (cancelled) return
      if (videoRef.current) {
        videoRef.current.preload = 'auto'
        videoRef.current.load()
      }

      probe = document.createElement('video')
      probe.muted = true
      probe.playsInline = true
      probe.preload = 'auto'
      probe.src = '/assets/ending-handwriting.m4v'

      const onSeeked = () => {
        if (cancelled || !probe) return
        try {
          const cw = 480
          const ch = 295
          const c = document.createElement('canvas')
          c.width = cw
          c.height = ch
          const ctx = c.getContext('2d')
          ctx.drawImage(probe, 0, 0, cw, ch)
          const img = ctx.getImageData(0, 0, cw, ch).data

          const y0 = Math.floor(ch * 0.33)
          const y1 = Math.floor(ch * 0.49)
          const xStart = Math.floor(cw * 0.97)
          const xEnd = Math.floor(cw * 0.78)

          let dotMaxX = -1
          let dotMinX = -1
          for (let x = xStart; x >= xEnd; x -= 1) {
            let colBright = 0
            for (let y = y0; y <= y1; y += 1) {
              const idx = (y * cw + x) * 4
              if (img[idx] > colBright) colBright = img[idx]
            }
            if (colBright > 95) {
              if (dotMaxX === -1) dotMaxX = x
              dotMinX = x
            } else if (dotMaxX !== -1 && dotMinX - x >= 3) {
              break
            }
          }

          if (dotMaxX !== -1 && dotMinX !== -1 && dotMaxX - dotMinX <= 12) {
            let sumW = 0
            let sumX = 0
            let sumY = 0
            for (let y = y0; y <= y1; y += 1) {
              for (let x = dotMinX - 1; x <= dotMaxX + 1; x += 1) {
                const w = img[(y * cw + x) * 4]
                if (w > 50) {
                  sumW += w
                  sumX += x * w
                  sumY += y * w
                }
              }
            }
            if (sumW > 0) {
              const uCenter = sumX / sumW / cw
              const vCenter = 1.0 - sumY / sumW / ch
              dotInfoUniformRef.current.value.set(uCenter, vCenter, 0.0136, 1.0)
            }
          }
        } catch {
          // Fallback coordinates remain active
        }
        cleanupProbe()
      }

      const onLoadedMetadata = () => {
        if (cancelled || !probe) return
        if (Number.isFinite(probe.duration) && probe.duration > 1) {
          probe.currentTime = Math.max(0, probe.duration - 0.12)
        }
      }

      probe.addEventListener('loadedmetadata', onLoadedMetadata, { once: true })
      probe.addEventListener('seeked', onSeeked, { once: true })
      probe.load()
    }, 2400)

    return () => {
      cancelled = true
      window.clearTimeout(deferTimer)
      cleanupProbe()
    }
  }, [])

  useEffect(() => {
    const wrap = canvasWrapRef.current
    const videoEl = videoRef.current
    if (!wrap) return undefined

    let width = window.innerWidth
    let height = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 1.4)

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      })
    } catch {
      setStagePhase('crawl')
      return undefined
    }

    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.14
    wrap.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#02040a')

    const camera = new THREE.PerspectiveCamera(72, width / height, 0.1, 320)

    const disposables = []
    const reg = (x) => {
      disposables.push(x)
      return x
    }

    const sunDir = new THREE.Vector3(14, 15, 10).normalize()
    scene.add(new THREE.HemisphereLight('#d6e8ff', '#070d18', 0.78))
    const sun = new THREE.DirectionalLight('#fff5e0', 3.0)
    sun.position.set(14, 15, 10)
    scene.add(sun)

    // 1. LUSH GLITTERING STARRY COSMOS
    const cosmosStars = createRealisticStarfield(reg, {
      count: 14500,
      zMin: -230,
      zMax: 32,
      spreadX: 280,
      spreadY: 185,
      pixelRatio: window.devicePixelRatio || 1.6,
    })
    scene.add(cosmosStars.points)

    // 1B. STAR TREK WARP-OUT HYPERSPACE DECELERATION STREAKS (0.0s .. 1.85s arrival!)
    const WARP_OUT_COUNT = 300
    const warpOutSeeds = []
    const warpOutPos = new Float32Array(WARP_OUT_COUNT * 6)
    const warpOutCol = new Float32Array(WARP_OUT_COUNT * 6)
    const warpCols = [
      new THREE.Color('#e0f2fe'),
      new THREE.Color('#7dd3fc'),
      new THREE.Color('#38bdf8'),
      new THREE.Color('#fef3c7'),
      new THREE.Color('#ffffff'),
    ]
    for (let i = 0; i < WARP_OUT_COUNT; i += 1) {
      const ang = Math.random() * Math.PI * 2
      const rad = 0.9 + Math.pow(Math.random(), 0.65) * 15.0
      warpOutSeeds.push({
        x: Math.cos(ang) * rad,
        y: Math.sin(ang) * rad + 0.8,
        zSeed: Math.random(),
        speed: 0.75 + Math.random() * 0.9,
      })
      const c = warpCols[i % warpCols.length]
      const b = i * 6
      warpOutCol[b] = c.r
      warpOutCol[b + 1] = c.g
      warpOutCol[b + 2] = c.b
      warpOutCol[b + 3] = c.r * 0.15
      warpOutCol[b + 4] = c.g * 0.32
      warpOutCol[b + 5] = c.b * 0.68
    }
    const warpOutGeo = reg(new THREE.BufferGeometry())
    warpOutGeo.setAttribute('position', new THREE.BufferAttribute(warpOutPos, 3))
    warpOutGeo.setAttribute('color', new THREE.BufferAttribute(warpOutCol, 3))
    const warpOutMat = reg(
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    const warpOutLines = new THREE.LineSegments(warpOutGeo, warpOutMat)
    warpOutLines.frustumCulled = false
    scene.add(warpOutLines)

    // 2. LOW-HORIZON BLUE MARBLE EARTH SPHERE
    const exoHorizon = buildRealisticPlanetGroup('earth', 26, reg, sunDir, 768)
    exoHorizon.group.position.set(0, -31.8, -28)
    exoHorizon.planetMesh.rotation.x = -0.58
    exoHorizon.planetMesh.rotation.z = -0.22
    if (exoHorizon.cloudMesh) {
      exoHorizon.cloudMesh.rotation.x = -0.58
      exoHorizon.cloudMesh.rotation.z = -0.22
    }
    scene.add(exoHorizon.group)

    // 3. CURVED FLIGHT PATH
    const orbitBacksideCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(3.6, -1.55, -1.2),
      new THREE.Vector3(0.85, -0.95, -7.8),
      new THREE.Vector3(-3.6, -1.85, -15.8),
      new THREE.Vector3(-8.2, -4.65, -23.6),
      new THREE.Vector3(-10.4, -7.95, -29.2),
      new THREE.Vector3(-11.2, -12.2, -35.0),
    ])

    const starship = createHeroSpacecraft(disposables)
    starship.group.scale.setScalar(0.55)
    scene.add(starship.group)

    // 4. WIDE-SPAN 3D STARLIGHT HANDWRITING PLANE
    let videoTex = null
    if (videoEl) {
      videoTex = reg(new THREE.VideoTexture(videoEl))
      videoTex.minFilter = THREE.LinearFilter
      videoTex.magFilter = THREE.LinearFilter
      videoTex.colorSpace = THREE.SRGBColorSpace
    }

    const getScriptScale = (vw, vh) => {
      const aspect = vw / Math.max(1, vh)
      const frustumH = 2 * 11.7 * Math.tan(THREE.MathUtils.degToRad(45 * 0.5))
      const frustumW = frustumH * aspect
      let targetW = frustumW * 0.88
      let targetH = targetW / 1.627
      if (targetH > frustumH * 0.8) {
        targetH = frustumH * 0.8
        targetW = targetH * 1.627
      }
      return [targetW, targetH]
    }

    const scriptGeo = reg(new THREE.PlaneGeometry(1, 1))
    const scriptMat = reg(
      new THREE.ShaderMaterial({
        vertexShader: HANDWRITING_STAR_VERT,
        fragmentShader: HANDWRITING_STAR_FRAG,
        uniforms: {
          uVideoTex: { value: videoTex },
          uReveal: revealUniformRef.current,
          uTime: { value: 0 },
          uDotInfo: dotInfoUniformRef.current,
        },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    const scriptMesh = new THREE.Mesh(scriptGeo, scriptMat)
    const [initW, initH] = getScriptScale(width, height)
    scriptMesh.scale.set(initW, initH, 1)
    scriptMesh.position.set(0, 3.15, -7.2)
    scene.add(scriptMesh)

    const unsubTex = onPlanetTextureLoaded(() => {})

    const handleResize = () => {
      width = window.innerWidth
      height = window.innerHeight
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      const [sw, sh] = getScriptScale(width, height)
      scriptMesh.scale.set(sw, sh, 1)
    }
    window.addEventListener('resize', handleResize)

    let rafId = 0
    let triggeredCrawl = false
    let triggeredStarscript = false

    camera.position.set(0, 0.85, 4.5)
    camera.lookAt(0, -0.2, -14)
    renderer.compile(scene, camera)
    renderer.render(scene, camera)

    let lastNow = performance.now()
    let elapsedSec = 0

    const animate = (now) => {
      if (exitingRef.current) return
      const dt = Math.min(0.025, Math.max(0, (now - lastNow) * 0.001))
      lastNow = now
      elapsedSec += dt
      cosmosStars.material.uniforms.uTime.value = elapsedSec
      scriptMat.uniforms.uTime.value = elapsedSec

      const warpOutProgress = Math.min(1, elapsedSec / 1.85)
      const warpOutEase = 1 - Math.pow(1 - warpOutProgress, 3)
      const targetFov = THREE.MathUtils.lerp(74, 45, warpOutEase)
      if (Math.abs(camera.fov - targetFov) > 0.04) {
        camera.fov = targetFov
        camera.updateProjectionMatrix()
      }

      if (warpOutProgress < 0.99) {
        warpOutLines.visible = true
        const rem = 1 - warpOutEase
        warpOutMat.opacity = rem * 0.95
        const streakLen = 0.4 + rem * 32.0
        const posAttr = warpOutGeo.attributes.position
        for (let i = 0; i < WARP_OUT_COUNT; i += 1) {
          const s = warpOutSeeds[i]
          const travel = (s.zSeed + warpOutEase * s.speed * 2.2) % 1
          const zHead = -72.0 + travel * 78.0
          const zTail = zHead - streakLen * s.speed
          const b = i * 6
          warpOutPos[b] = s.x
          warpOutPos[b + 1] = s.y
          warpOutPos[b + 2] = zHead
          warpOutPos[b + 3] = s.x
          warpOutPos[b + 4] = s.y
          warpOutPos[b + 5] = zTail
        }
        posAttr.needsUpdate = true
      } else if (warpOutLines.visible) {
        warpOutLines.visible = false
      }

      if (flashRef.current) {
        const fadeOut = Math.max(0, 1 - elapsedSec / 0.72)
        flashRef.current.style.opacity = String(fadeOut * fadeOut)
      }

      const flightElapsed = Math.max(0, elapsedSec - 0.55)
      const rawU = Math.min(1, flightElapsed / 10.2)
      const u = rawU < 0.5 ? 2 * rawU * rawU : 1 - Math.pow(-2 * rawU + 2, 2) / 2
      if (u < 0.98) {
        starship.group.visible = true
        const pt = orbitBacksideCurve.getPointAt(u)
        const ahead = orbitBacksideCurve.getPointAt(Math.min(1, u + 0.02))
        starship.group.position.copy(pt)
        starship.group.lookAt(2 * pt.x - ahead.x, 2 * pt.y - ahead.y, 2 * pt.z - ahead.z)
        starship.group.rotateZ(0.36 * Math.sin(u * Math.PI))
        const horizonFade = u > 0.84 ? 1 - (u - 0.84) / 0.14 : 1
        const warpStretchZ = 1 + (1 - warpOutEase) * 1.1
        const baseS = 0.55 * Math.max(0.05, horizonFade)
        starship.group.scale.set(baseS, baseS, baseS * warpStretchZ)
        starship.setThrottle((1.15 - u * 0.55) * horizonFade, elapsedSec)
      } else {
        starship.group.visible = false
      }

      const skyTilt = THREE.MathUtils.smoothstep(elapsedSec, 10.2, 12.8)
      const camY = THREE.MathUtils.lerp(0.85, 2.35, skyTilt)
      const lookY = THREE.MathUtils.lerp(-0.2, 3.45, skyTilt)
      camera.position.set(0, camY, 4.5)
      camera.lookAt(0, lookY, -14)

      scriptMesh.lookAt(camera.position)
      exoHorizon.planetMesh.rotation.y = elapsedSec * 0.022
      if (exoHorizon.cloudMesh) exoHorizon.cloudMesh.rotation.y = elapsedSec * 0.032

      if (!triggeredCrawl && elapsedSec >= 1.35) {
        triggeredCrawl = true
        setStagePhase('crawl')
      }

      if (!triggeredStarscript && elapsedSec >= 12.1) {
        triggeredStarscript = true
        setStagePhase('starscript')
      }

      renderer.render(scene, camera)
      rafId = window.requestAnimationFrame(animate)
    }

    rafId = window.requestAnimationFrame(animate)

    return () => {
      unsubTex()
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', handleResize)
      disposables.forEach((d) => {
        if (!d?.userData?.shared) d?.dispose?.()
      })
      renderer.dispose()
      if (renderer.domElement.parentNode === wrap) {
        wrap.removeChild(renderer.domElement)
      }
    }
  }, [])

  useEffect(() => {
    if (stagePhase !== 'starscript' || !videoRef.current) return undefined
    const v = videoRef.current
    let fadeRaf = 0

    const fadeRevealIn = () => {
      revealUniformRef.current.value = Math.min(1, revealUniformRef.current.value + 0.048)
      if (revealUniformRef.current.value < 1) {
        fadeRaf = window.requestAnimationFrame(fadeRevealIn)
      }
    }

    const handlePlaying = () => {
      v.playbackRate = 3.6
      window.setTimeout(() => {
        fadeRaf = window.requestAnimationFrame(fadeRevealIn)
      }, 50)
    }

    const handleEnded = () => {
      v.pause()
      if (Number.isFinite(v.duration) && v.duration > 0.1) {
        v.currentTime = Math.max(0, v.duration - 0.03)
      }
      setSignatureFinished(true)
    }

    v.addEventListener('playing', handlePlaying)
    v.addEventListener('ended', handleEnded)

    v.currentTime = 0
    v.playbackRate = 3.6
    v.play()
      .then(() => {
        v.playbackRate = 3.6
        if (revealUniformRef.current.value === 0) {
          window.setTimeout(() => {
            fadeRaf = window.requestAnimationFrame(fadeRevealIn)
          }, 65)
        }
      })
      .catch(() => {
        revealUniformRef.current.value = 1
        setSignatureFinished(true)
      })

    return () => {
      window.cancelAnimationFrame(fadeRaf)
      v.removeEventListener('playing', handlePlaying)
      v.removeEventListener('ended', handleEnded)
    }
  }, [stagePhase])

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('17762583565@163.com')
      setEmailCopied(true)
      window.setTimeout(() => setEmailCopied(false), 2000)
    } catch {
      window.location.href = 'mailto:17762583565@163.com'
    }
  }

  return (
    <section
      className={`newworld-stage${isExiting ? ' is-departing' : ''}`}
      style={{ animation: 'none' }}
    >
      <div className="newworld-canvas-wrap" ref={canvasWrapRef} />
      <div
        className="newworld-flash"
        ref={flashRef}
        style={{ opacity: 1 }}
        aria-hidden="true"
      />

      <video
        ref={videoRef}
        className="newworld-video-source"
        muted
        playsInline
        preload="none"
        crossOrigin="anonymous"
      >
        <source src="/assets/ending-handwriting.m4v" type="video/mp4" />
        <source src="/assets/ending-handwriting.mov" type="video/quicktime" />
      </video>

      {stagePhase === 'crawl' && (
        <div className="newworld-crawl-theater">
          <div className="newworld-cipher-banner">
            <p className="newworld-cipher-sub">
              <DecryptedText
                text="Earth, we are coming home"
                animateOn="view"
                sequential
                speed={46}
                maxIterations={10}
                characters="01ΞΔΛΩΨΣΦ§¤#%*+<>"
                scrambleColor="#8cc8ff"
              />
            </p>
          </div>

          <div className="starwars-crawl-Mask">
            <div className="starwars-crawl-plane">
              <div className="starwars-crawl-content">
                <p className="starwars-crawl-line starwars-crawl-line--lead">
                  This is the start of something good...
                </p>
                <p className="starwars-crawl-line">and it will get better...</p>
                <p className="starwars-crawl-line starwars-crawl-line--thanks">thank you,</p>
                <p className="starwars-crawl-line starwars-crawl-line--sign">Quan Zhong.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="newworld-bottom-stack">
        <p
          className={`newworld-closing-whisper${signatureFinished ? ' is-visible' : ''}`}
        >
          <span>
            {copy.epilogue?.closingEcoLine ||
              '少耗一点燃料，护好身边的小动物，让这个世界温柔地变好。'}
          </span>
        </p>

        <footer
          className={`newworld-comms-bar${signatureFinished ? ' is-visible' : ''}`}
        >
          <button type="button" className="newworld-chip" onClick={handleCopyEmail}>
            <Mail size={14} />
            <span>17762583565@163.com</span>
            <small>{emailCopied ? copy.galaxyHud.copiedEmail : copy.galaxyHud.copyEmail}</small>
            {emailCopied ? <Check size={13} /> : <Copy size={13} />}
          </button>

          <a
            href="https://www.linkedin.com/in/quan-zhong-ss92"
            target="_blank"
            rel="noreferrer"
            className="newworld-chip"
          >
            <Linkedin size={14} />
            <span>LinkedIn</span>
            <ArrowUpRight size={13} />
          </a>

          <a
            href={copy.builds.app?.primaryHref}
            target="_blank"
            rel="noreferrer"
            className="newworld-chip"
          >
            <Gamepad2 size={14} />
            <span>{copy.builds.appTitle}</span>
            <ArrowUpRight size={13} />
          </a>
        </footer>
      </div>
    </section>
  )
}
