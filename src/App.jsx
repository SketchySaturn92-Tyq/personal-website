import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Globe, Menu, Music, Volume2, X } from 'lucide-react'

import ClickSpark from './components/ClickSpark'
import Noise from './components/Noise'

import { AmbientChordPlayer } from './AmbientAudio'
import CertificateQuickLook from './CertificateQuickLook'
import CursorLens from './CursorLens'
import GalacticMainStage, { GALACTIC_DESTINATIONS } from './GalacticMainStage'
import OpeningMotion from './OpeningMotion'
import PaperPreview from './PaperPreview'
import { preloadPlanetTextures } from './RealisticCosmos'

const PlanetStandalonePage = lazy(() => import('./PlanetPages'))
const NewWorldFinale = lazy(() => import('./NewWorldFinale'))

import {
  certificateAssetsById,
  copyByLanguage,
  languageOptions,
  nengwanGamesAssets,
  paperPreviewCopyByLanguage,
} from './data/portfolioCopy'

export default function App() {
  const audioRef = useRef(null)
  // Store continuous flight progress in a ref instead of React state -> ZERO 60fps root re-renders!
  const galaxyProgressRef = useRef(0)
  const exitTimerRef = useRef(0)

  const [menuOpen, setMenuOpen] = useState(false)
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false)
  const [soundPlaying, setSoundPlaying] = useState(true)

  const [activePlanetId, setActivePlanetId] = useState(null)
  const [isExitingPlanet, setIsExitingPlanet] = useState(false)
  const [flightCommand, setFlightCommand] = useState({
    curT: 0,
    targetT: 0,
    cooldownDestId: null,
    autopilotDestId: null,
    nonce: 0,
  })

  const [quickLookCertificate, setQuickLookCertificate] = useState(null)
  const [paperPreview, setPaperPreview] = useState(null)

  const [loadingActive, setLoadingActive] = useState(() => {
    if (typeof window === 'undefined') return false
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  const [loadingFading, setLoadingFading] = useState(false)
  const [loadProgress, setLoadProgress] = useState(0)
  const openingPrewarmedRef = useRef(false)
  const stagePrewarmedRef = useRef(false)
  const phase2StartedRef = useRef(false)

  // Mounted sequentially behind the #000000 preloader AFTER all 15 planet textures
  // decode, so both WebGL contexts compile textured shaders & upload mipmaps to VRAM
  // before the opening animation starts playing!
  const [introMounted, setIntroMounted] = useState(false)
  const [introPlaying, setIntroPlaying] = useState(false)
  const [stageMounted, setStageMounted] = useState(() => !loadingActive)
  const [stageLive, setStageLive] = useState(() => !loadingActive)

  const [language, setLanguage] = useState(() => {
    if (typeof window === 'undefined') return 'zh'
    const stored = window.localStorage.getItem('portfolio-language')
    return copyByLanguage[stored] ? stored : 'zh'
  })

  const copy = copyByLanguage[language]
  const paperPreviewCopy = paperPreviewCopyByLanguage[language]
  const currentLanguage =
    languageOptions.find((item) => item.code === language) || languageOptions[0]

  useEffect(() => {
    const player = new AmbientChordPlayer()
    audioRef.current = player
    player.start()
    const onCtcShimmer = (e) => {
      player.playTimeReversalShimmer(Boolean(e?.detail?.engaging))
    }
    window.addEventListener('ss92-ctc-shimmer', onCtcShimmer)
    return () => {
      window.removeEventListener('ss92-ctc-shimmer', onCtcShimmer)
      window.clearTimeout(exitTimerRef.current)
      player.dispose()
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = currentLanguage.htmlLang
    window.localStorage.setItem('portfolio-language', language)
  }, [currentLanguage.htmlLang, language])

  // =========================================================================
  // STRICT TWO-PHASE LOADING PIPELINE (Instant HTML Entry + Zero Mobile Hitch):
  // - Step 0 (index.html + main.jsx, <5 KB): User enters page immediately;
  //   #boot-loader (0% -> 30%) loads engine & non-"My Vision" route chunks.
  // - Phase 1 (30% -> 100% behind #boot-loader):
  //   1) ALL 15 planetary 2K WebP textures downloaded & off-thread decoded
  //   2) Saturn Nengwan covers + Jupiter timeline thumbnails decoded
  //   3) OpeningMotion mounted & GPU shaders/textures prewarmed in VRAM
  //   4) GalacticMainStage mounted & GPU shaders/textures prewarmed in VRAM
  // - Phase 2 (triggered ONLY once animation playback begins):
  //   - Loads "我的愿景" (NewWorldFinale chunk + ending-handwriting.m4v video),
  //     full-res certificate modal scans, and optional non-blocking Latin fonts.
  // =========================================================================
  useEffect(() => {
    const boot = typeof window !== 'undefined' ? window.__SPACE_BOOT__ : null
    if (!loadingActive) {
      boot?.finish?.()
      return undefined
    }

    let cancelled = false
    let textureRatio = 0
    let texturesSettled = false
    let chunksLoaded = 0
    const totalChunks = 2
    let mediaRatio = 0
    let mediaStarted = false
    let introMountTriggered = false
    let stageMountTriggered = false
    let finished = false

    // 1. Attach to singleton 15-planet WebP download & real-decode pipeline
    //    (ZERO premature 12s fake-timeout: resolves ONLY when planet bitmaps are genuinely decoded!)
    preloadPlanetTextures((ratio) => {
      textureRatio = ratio
      boot?.setTextureRatio?.(ratio)
    }).then(() => {
      texturesSettled = true
      textureRatio = 1
      boot?.setTextureRatio?.(1)
    })

    // 2. Non-NewWorld route chunks (already warmed by main.jsx)
    const bumpChunk = () => {
      chunksLoaded += 1
    }
    import('./PlanetPages').then(bumpChunk).catch(bumpChunk)
    import('./BlackHoleShaderStage').then(bumpChunk).catch(bumpChunk)

    // 3. Start lightweight planet UI thumbnails ONLY AFTER all 15 planet 3D textures
    //    finish downloading so ZERO HTTP bandwidth is stolen from planet surfaces!
    const startUiThumbWarmup = () => {
      if (mediaStarted) return
      mediaStarted = true
      const baseUrl = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/')
      const mediaUrls = [
        `${baseUrl}projects/nengwan/icon.png`,
        ...nengwanGamesAssets.map((g) => g.image),
        ...Object.values(certificateAssetsById).map((c) => c.thumb),
      ].filter(Boolean)
      let mediaDoneCount = 0
      if (mediaUrls.length === 0) {
        mediaRatio = 1
        return
      }
      mediaUrls.forEach((src) => {
        let imgSettled = false
        const img = new Image()
        const onSettled = () => {
          if (imgSettled) return
          imgSettled = true
          window.clearTimeout(imgGuard)
          mediaDoneCount += 1
          mediaRatio = mediaDoneCount / mediaUrls.length
        }
        const imgGuard = window.setTimeout(onSettled, 8000)
        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().catch(() => {}).finally(onSettled)
          } else {
            onSettled()
          }
        }
        img.onerror = onSettled
        img.src = src
      })
    }

    const finishPhase1 = () => {
      if (finished || cancelled) return
      finished = true
      setLoadProgress(100)
      const startReveal = () => {
        if (cancelled) return
        setIntroPlaying(true)
        setLoadingFading(true)
        window.setTimeout(() => {
          if (!cancelled) setLoadingActive(false)
        }, 480)
      }
      if (boot?.finish) {
        boot.finish(startReveal)
      } else {
        startReveal()
      }
    }

    let rafId = 0
    const tick = () => {
      if (cancelled || finished) return

      if (texturesSettled && !mediaStarted) {
        startUiThumbWarmup()
      }

      const bootAtTail = !boot || (boot.getProgress?.() ?? 97) >= 97

      // Mount OpeningMotion ONLY after ALL 15 planet textures are genuinely decoded
      // AND #boot-loader has glided smoothly into 97%+
      if (!introMountTriggered && texturesSettled && bootAtTail) {
        introMountTriggered = true
        setIntroMounted(true)
      }

      // Report GPU step 1 and mount GalacticMainStage on the next animation frame
      if (!stageMountTriggered && openingPrewarmedRef.current) {
        stageMountTriggered = true
        boot?.setGpuStep?.(1)
        window.requestAnimationFrame(() => {
          if (!cancelled) setStageMounted(true)
        })
      }

      if (stagePrewarmedRef.current) {
        boot?.setGpuStep?.(2)
      }

      const chunkScore = chunksLoaded / totalChunks
      const openingScore = openingPrewarmedRef.current ? 1 : introMountTriggered ? 0.45 : 0
      const stageScore = stagePrewarmedRef.current ? 1 : stageMountTriggered ? 0.45 : 0
      const phase1Sub =
        chunkScore * 0.06 +
        textureRatio * 0.62 +
        mediaRatio * 0.06 +
        openingScore * 0.13 +
        stageScore * 0.13
      const fallbackPct = Math.min(99, Math.round(20 + phase1Sub * 79))
      setLoadProgress((prev) => (fallbackPct > prev ? fallbackPct : prev))

      const phase1Complete =
        texturesSettled &&
        chunksLoaded >= totalChunks &&
        mediaRatio >= 1 &&
        openingPrewarmedRef.current &&
        stagePrewarmedRef.current

      if (phase1Complete) {
        finishPhase1()
        return
      }
      rafId = window.requestAnimationFrame(tick)
    }
    rafId = window.requestAnimationFrame(tick)

    return () => {
      cancelled = true
      window.cancelAnimationFrame(rafId)
    }
  }, [loadingActive])

  // Phase 2A: Once the opening animation starts playing (after 100% of planet 3D
  // textures are ALREADY in GPU VRAM!), preload "我的愿景" (NewWorldFinale chunk +
  // in-memory Blob URL for ending-handwriting.m4v) + secondary detail cards sequentially!
  useEffect(() => {
    if (loadingActive && !introPlaying) return undefined
    if (phase2StartedRef.current) return undefined
    phase2StartedRef.current = true
    let aborted = false
    const timer = window.setTimeout(async () => {
      const baseUrl = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/')
      import('./NewWorldFinale').catch(() => {})
      try {
        if (typeof window !== 'undefined' && !window.__HANDWRITING_VIDEO_BLOB_URL__) {
          const res = await fetch(`${baseUrl}assets/ending-handwriting.m4v`, {
            cache: 'force-cache',
          })
          if (res.ok) {
            const rawBlob = await res.blob()
            const mp4Blob = rawBlob.type
              ? rawBlob
              : new Blob([rawBlob], { type: 'video/mp4' })
            if (!aborted) {
              window.__HANDWRITING_VIDEO_BLOB_URL__ = URL.createObjectURL(mp4Blob)
            }
          }
        }
      } catch {
        // NewWorldFinale falls back directly to `${BASE_URL}assets/ending-handwriting.m4v`
      }

      // Sequential warm of secondary inside-planet detail images after handwriting video
      const secondaryImgs = [
        `${baseUrl}projects/rag-flow-optimized.png`,
        `${baseUrl}assets/gaming-setup.jpg`,
        `${baseUrl}projects/pawlog-overview.png`,
      ]
      for (let i = 0; i < secondaryImgs.length; i += 1) {
        if (aborted) break
        await new Promise((resolve) => {
          const img = new Image()
          img.decoding = 'async'
          if ('fetchPriority' in img) img.fetchPriority = 'low'
          img.onload = resolve
          img.onerror = resolve
          img.src = secondaryImgs[i]
        })
      }
    }, 600)
    return () => {
      aborted = true
      window.clearTimeout(timer)
    }
  }, [loadingActive, introPlaying])

  // Phase 2B: Gently trickle full-res certificate modal scans 1-by-1 ONLY after
  // entering outer space (stageLive) so zero image decodes ever compete with the opening sequence!
  useEffect(() => {
    if (!stageLive) return undefined
    let stopped = false
    const scans = Object.values(certificateAssetsById)
      .map((c) => c?.image)
      .filter(Boolean)
    let idx = 0
    let timer = 0
    const loadNext = () => {
      if (stopped || idx >= scans.length) return
      const img = new Image()
      img.decoding = 'async'
      if ('fetchPriority' in img) img.fetchPriority = 'low'
      const next = () => {
        if (!stopped) timer = window.setTimeout(loadNext, 550)
      }
      img.onload = next
      img.onerror = next
      img.src = scans[idx]
      idx += 1
    }
    timer = window.setTimeout(loadNext, 1800)
    return () => {
      stopped = true
      window.clearTimeout(timer)
    }
  }, [stageLive])

  const toggleSound = () => {
    const player = audioRef.current
    if (!player) return
    if (soundPlaying) {
      if (!player.isAudible()) {
        player.unlockFromGesture()
        setSoundPlaying(true)
        return
      }
      player.stop()
      setSoundPlaying(false)
    } else if (player.start()) {
      setSoundPlaying(true)
    }
  }

  const selectLanguage = (code) => {
    setLanguage(code)
    setLanguageMenuOpen(false)
    setMenuOpen(false)
  }

  // Zero-Hitch Undocking:
  // 1) Immediately wakes GalacticMainStage in cruise state behind the planet overlay (t = 0ms)
  // 2) Fades the planet overlay out cleanly via GPU opacity (240ms) while pausing any secondary WebGL loop
  // 3) Unmounts the overlay cleanly once invisible -> zero frozen frame, zero camera snap!
  const handleUndockFromPlanet = useCallback(
    (departedId, advanceForward = true) => {
      if (!departedId || isExitingPlanet) return

      const currentT = galaxyProgressRef.current
      if (departedId === 'blackhole') {
        setFlightCommand((prev) => ({
          curT: currentT,
          targetT: currentT,
          cooldownDestId: 'blackhole',
          autopilotDestId: null,
          nonce: prev.nonce + 1,
        }))
      } else if (departedId === 'newworld') {
        galaxyProgressRef.current = 0.9
        setFlightCommand((prev) => ({
          curT: 0.91,
          targetT: 0.9,
          cooldownDestId: 'newworld',
          autopilotDestId: null,
          nonce: prev.nonce + 1,
        }))
      } else {
        const dest = GALACTIC_DESTINATIONS.find((d) => d.id === departedId)
        const baseT = dest ? dest.t : currentT
        const resumeT = advanceForward ? Math.min(0.94, baseT + 0.036) : baseT
        const nextTargetT = advanceForward ? Math.min(0.95, baseT + 0.052) : baseT
        galaxyProgressRef.current = resumeT
        setFlightCommand((prev) => ({
          curT: resumeT,
          targetT: nextTargetT,
          cooldownDestId: departedId,
          autopilotDestId: null,
          nonce: prev.nonce + 1,
        }))
      }

      setIsExitingPlanet(true)
      window.clearTimeout(exitTimerRef.current)
      exitTimerRef.current = window.setTimeout(() => {
        setActivePlanetId(null)
        setIsExitingPlanet(false)
      }, 240)
    },
    [isExitingPlanet],
  )

  const handleSelectSectionFromHeader = (planetId) => {
    setMenuOpen(false)
    window.clearTimeout(exitTimerRef.current)
    setIsExitingPlanet(false)
    const currentT = galaxyProgressRef.current
    if (!planetId) {
      setFlightCommand((prev) => ({
        curT: currentT,
        targetT: 0,
        cooldownDestId: null,
        autopilotDestId: 'origin',
        nonce: prev.nonce + 1,
      }))
      setActivePlanetId(null)
      return
    }
    const dest = GALACTIC_DESTINATIONS.find((d) => d.id === planetId)
    if (!dest) return
    setActivePlanetId(null)
    setFlightCommand((prev) => ({
      curT: currentT,
      targetT: dest.t,
      cooldownDestId: null,
      autopilotDestId: dest.id,
      nonce: prev.nonce + 1,
    }))
  }

  const headerNavItems = [
    { id: null, label: copy.galaxyHud.navHome || '星际航线' },
    ...GALACTIC_DESTINATIONS.map((d) => ({
      id: d.id,
      label: copy.destinations?.[d.id]?.navTitle || copy.destinations?.[d.id]?.shortLabel,
    })),
  ]

  // The stage starts rendering only once the ship departs; before that it is
  // mounted but idle, so building it costs no animation frames.
  const galaxyPaused = !stageLive || (activePlanetId !== null && !isExitingPlanet)

  return (
    <ClickSpark
      sparkColor="#E5C99B"
      sparkSize={10}
      sparkRadius={24}
      sparkCount={8}
      sparkWidth={1.5}
      duration={500}
      glow={0.5}
    >
      <div className="studio-app is-galactic-viewport">
        {loadingActive && typeof window !== 'undefined' && !window.__SPACE_BOOT__ && (
          <div
            className={`space-loader${loadingFading ? ' is-fading' : ''}`}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={loadProgress}
            aria-label={
              language === 'en'
                ? 'Loading Galactic Stage'
                : language === 'fr'
                  ? 'Chargement de la scène spatiale'
                  : language === 'zhHant'
                    ? '正在載入星際航線資源'
                    : '正在加载星际航线资源'
            }
          >
            <div className="space-loader__inner">
              <div className="space-loader__track">
                <div
                  className="space-loader__fill"
                  style={{ transform: `scaleX(${loadProgress / 100})` }}
                />
              </div>
              <div className="space-loader__meta">
                <span>
                  {language === 'en'
                    ? 'LOADING COSMOS'
                    : language === 'fr'
                      ? 'CHARGEMENT DU COSMOS'
                      : language === 'zhHant'
                        ? '正在預載深空資源'
                        : '正在预载深空资源'}
                </span>
                <span className="space-loader__pct">{loadProgress}%</span>
              </div>
            </div>
          </div>
        )}

        {introMounted && (
          <OpeningMotion
            copy={copy.opening}
            paused={!introPlaying}
            onOpeningPrewarmed={() => {
              openingPrewarmedRef.current = true
            }}
            onPortalOpen={() => setStageLive(true)}
            onComplete={() => {
              setStageLive(true)
              setIntroPlaying(false)
              window.setTimeout(() => {
                setIntroMounted(false)
              }, 1400)
            }}
          />
        )}

        <CursorLens />
        <Noise fixed opacity={0.016} blendMode="normal" fps={0} contrast={0.42} zIndex={390} />

        {/* Top Header */}
        <header className="studio-header is-floating" style={{ zIndex: 90 }}>
          <div className="studio-header__left">
            <button
              type="button"
              className="studio-wordmark"
              style={{ border: 0, background: 'transparent', padding: 0 }}
              aria-label={copy.wordmarkAria}
              onClick={() => handleSelectSectionFromHeader(null)}
            >
              SS<span className="studio-wordmark__dot">92.</span>
            </button>
          </div>

          <nav className="studio-nav" aria-label="Portfolio Sections">
            {headerNavItems.map((item) => (
              <button
                key={item.id || 'galaxy'}
                type="button"
                className={`studio-nav-btn${activePlanetId === item.id ? ' is-active' : ''}`}
                onClick={() => handleSelectSectionFromHeader(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="studio-header__right">
            <button
              type="button"
              className={`studio-sound-pill${soundPlaying ? ' is-playing' : ''}`}
              onClick={toggleSound}
              data-cursor="SOUND"
            >
              {soundPlaying ? <Volume2 size={13} /> : <Music size={13} />}
              <span>{soundPlaying ? copy.soundOnLabel : copy.soundOffLabel}</span>
            </button>

            <div className="studio-lang">
              <button
                type="button"
                className="studio-lang__trigger"
                aria-label={copy.languageAria}
                aria-expanded={languageMenuOpen}
                onClick={() => setLanguageMenuOpen((prev) => !prev)}
              >
                <Globe size={14} />
                <span>{currentLanguage.shortLabel}</span>
              </button>

              {languageMenuOpen && (
                <div className="studio-lang__menu" role="menu" aria-label={copy.languageAria}>
                  {languageOptions.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      role="menuitem"
                      className={item.code === language ? 'is-active' : ''}
                      onClick={() => selectLanguage(item.code)}
                    >
                      <span>{item.label}</span>
                      <small>{item.shortLabel}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              className="studio-burger"
              aria-label={menuOpen ? copy.menuClose : copy.menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          {menuOpen && (
            <div className="studio-mobile-drawer">
              <nav aria-label="Mobile">
                {headerNavItems.map((item) => (
                  <button
                    key={item.id || 'galaxy'}
                    type="button"
                    className="studio-mobile-nav-btn"
                    onClick={() => handleSelectSectionFromHeader(item.id)}
                  >
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          )}
        </header>

        {stageMounted && (
          <GalacticMainStage
            copy={copy}
            paused={galaxyPaused}
            flightCommand={flightCommand}
            initialProgress={galaxyProgressRef.current}
            onProgressChange={(t) => {
              galaxyProgressRef.current = t
            }}
            onBlackHoleDive={() => audioRef.current?.playBlackHoleEntry(language)}
            onEnterPlanet={(planetId, lastT) => {
              galaxyProgressRef.current = lastT
              setIsExitingPlanet(false)
              setActivePlanetId(planetId)
            }}
            onStagePrewarmed={() => {
              stagePrewarmedRef.current = true
            }}
          />
        )}

        <Suspense fallback={null}>
          {activePlanetId === 'newworld' && (
            <NewWorldFinale
              copy={copy}
              isExiting={isExitingPlanet}
              onBackToGalaxy={() => handleUndockFromPlanet('newworld', false)}
            />
          )}

          {activePlanetId && activePlanetId !== 'newworld' && (
            <PlanetStandalonePage
              planetId={activePlanetId}
              copy={copy}
              paperPreviewCopy={paperPreviewCopy}
              isExiting={isExitingPlanet}
              onUndock={(advanceForward = true) =>
                handleUndockFromPlanet(activePlanetId, advanceForward)
              }
              onOpenPaper={(paper) => setPaperPreview(paper)}
              onOpenCertificate={(cert) => setQuickLookCertificate(cert)}
            />
          )}
        </Suspense>

        {quickLookCertificate && (
          <CertificateQuickLook
            item={quickLookCertificate}
            ariaLabel={copy.quickLook.ariaLabel}
            closeLabel={copy.quickLook.closeLabel}
            onClose={() => setQuickLookCertificate(null)}
          />
        )}

        {paperPreview && (
          <PaperPreview paper={paperPreview} onClose={() => setPaperPreview(null)} />
        )}

        {/* Unified High-Priority Fixed Bottom "返回航线" Dock — Always Above All Planet Content */}
        {activePlanetId !== null &&
          typeof document !== 'undefined' &&
          createPortal(
            <div className={`orbital-return-dock${isExitingPlanet ? ' is-exiting' : ''}`}>
              <button
                type="button"
                className="orbital-return-btn"
                onClick={() =>
                  handleUndockFromPlanet(activePlanetId, activePlanetId !== 'newworld')
                }
              >
                <span className="orbital-return-btn__badge" aria-hidden="true">
                  <svg viewBox="0 0 16 16">
                    <path d="M9.8 3.6 5.2 8l4.6 4.4" />
                  </svg>
                </span>
                <span>{copy.galaxyHud.backToGalaxy}</span>
                <kbd className="orbital-return-btn__kbd" aria-hidden="true">
                  ESC
                </kbd>
              </button>
            </div>,
            document.body,
          )}
      </div>
    </ClickSpark>
  )
}
