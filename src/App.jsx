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
    return () => {
      window.clearTimeout(exitTimerRef.current)
      player.dispose()
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = currentLanguage.htmlLang
    window.localStorage.setItem('portfolio-language', language)
  }, [currentLanguage.htmlLang, language])

  // =========================================================================
  // STRICT TWO-PHASE LOADING PIPELINE (Zero Mobile Hitch Guarantee):
  // Phase 1 (behind #000000 progress bar — waits until 100% complete!):
  //   1) Fonts + ALL 15 planetary 2K textures downloaded & off-thread decoded
  //   2) All non-"My Vision" planet chunks (PlanetPages + BlackHoleShaderStage)
  //      & planet media (certificate thumbs/full-res + Nengwan covers) decoded
  //   3) OpeningMotion mounted & GPU shaders/textures prewarmed in VRAM
  //   4) GalacticMainStage mounted & GPU shaders/textures prewarmed in VRAM
  // Phase 2 (triggered ONLY once animation playback begins):
  //   - Loads "我的愿景" (NewWorldFinale chunk + ending-handwriting.m4v video)
  // =========================================================================
  useEffect(() => {
    if (!loadingActive) return undefined

    let cancelled = false
    let fontsDone = false
    let textureRatio = 0
    let chunksLoaded = 0
    const totalChunks = 2
    let mediaRatio = 0
    let introMountTriggered = false
    let stageMountTriggered = false
    let finished = false
    const startMs = performance.now()

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        fontsDone = true
      }).catch(() => {
        fontsDone = true
      })
    } else {
      fontsDone = true
    }

    // 1. All 15 planetary textures
    preloadPlanetTextures((ratio) => {
      textureRatio = ratio
    })

    // 2. Non-NewWorld route chunks (PlanetPages + BlackHoleShaderStage ONLY)
    const bumpChunk = () => {
      chunksLoaded += 1
    }
    import('./PlanetPages').then(bumpChunk).catch(bumpChunk)
    import('./BlackHoleShaderStage').then(bumpChunk).catch(bumpChunk)

    // 3. Non-NewWorld planet images (Jupiter certificates + Saturn Nengwan covers)
    const baseUrl = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/')
    const withBase = (p) => (p ? `${baseUrl}${String(p).replace(/^\//, '')}` : '')
    const mediaUrls = [
      withBase('/projects/nengwan/icon.png'),
      ...nengwanGamesAssets.map((g) => withBase(g.image)),
      ...Object.values(certificateAssetsById).flatMap((c) => [
        withBase(c.thumb),
        withBase(c.image),
      ]),
    ].filter(Boolean)
    let mediaDoneCount = 0
    if (mediaUrls.length === 0) {
      mediaRatio = 1
    } else {
      mediaUrls.forEach((src) => {
        const img = new Image()
        const onSettled = () => {
          mediaDoneCount += 1
          mediaRatio = mediaDoneCount / mediaUrls.length
        }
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
      setIntroPlaying(true)
      window.setTimeout(() => {
        if (!cancelled) setLoadingFading(true)
      }, 80)
      window.setTimeout(() => {
        if (!cancelled) setLoadingActive(false)
      }, 540)
    }

    let rafId = 0
    const tick = () => {
      if (cancelled || finished) return
      const elapsed = performance.now() - startMs

      // Mount OpeningMotion as soon as fonts + all 15 planet textures are ready
      if (!introMountTriggered && fontsDone && textureRatio >= 1) {
        introMountTriggered = true
        setIntroMounted(true)
      }

      // Mount GalacticMainStage right after OpeningMotion finishes its GPU prewarm
      // so the two WebGL shader compilations never contend on mobile GPUs
      if (!stageMountTriggered && openingPrewarmedRef.current) {
        stageMountTriggered = true
        setStageMounted(true)
      }

      const fontScore = fontsDone ? 1 : 0.4
      const chunkScore = chunksLoaded / totalChunks
      const openingScore = openingPrewarmedRef.current ? 1 : introMountTriggered ? 0.45 : 0
      const stageScore = stagePrewarmedRef.current ? 1 : stageMountTriggered ? 0.45 : 0

      const realWeighted =
        fontScore * 0.04 +
        textureRatio * 0.50 +
        chunkScore * 0.08 +
        mediaRatio * 0.12 +
        openingScore * 0.13 +
        stageScore * 0.13

      const target = Math.min(99, Math.round(realWeighted * 100))
      setLoadProgress((prev) => (target > prev ? target : prev))

      const phase1Complete =
        fontsDone &&
        textureRatio >= 1 &&
        chunksLoaded >= totalChunks &&
        mediaRatio >= 1 &&
        openingPrewarmedRef.current &&
        stagePrewarmedRef.current &&
        elapsed >= 900

      // 30s emergency safety valve only in case of dead offline socket
      if (phase1Complete || elapsed >= 30000) {
        if (!introMountTriggered) setIntroMounted(true)
        if (!stageMountTriggered) setStageMounted(true)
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

  // Phase 2: Load "我的愿景" (NewWorldFinale + ending handwriting video) ONLY
  // after Phase 1 finishes and the opening animation begins playing!
  useEffect(() => {
    if (loadingActive && !introPlaying) return undefined
    if (phase2StartedRef.current) return undefined
    phase2StartedRef.current = true
    const timer = window.setTimeout(() => {
      const baseUrl = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/')
      import('./NewWorldFinale').catch(() => {})
      fetch(`${baseUrl}assets/ending-handwriting.m4v`, { cache: 'force-cache' })
        .then((res) => res.arrayBuffer())
        .catch(() => {})
    }, 180)
    return () => window.clearTimeout(timer)
  }, [loadingActive, introPlaying])

  const toggleSound = () => {
    const player = audioRef.current
    if (!player) return
    if (soundPlaying) {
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
        {loadingActive && (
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
              setIntroMounted(false)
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
