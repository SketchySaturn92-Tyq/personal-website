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

  // Mount OpeningMotion immediately for instant first-frame entry while 2K planet
  // textures stream in parallel during the 9.5s starport sequence!
  const [introMounted, setIntroMounted] = useState(() => loadingActive)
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
  // INSTANT-ENTRY STREAMING PIPELINE (Zero Artificial Delay, 100% Full 2K Quality):
  // - Phase 0 (t ~ 0..250ms): Mount OpeningMotion immediately, compile its lightweight
  //   starport scene, and reveal the opening sequence instantaneously!
  // - Background Stream (during the 9.5s starport & animal sequence before planets appear):
  //   1) Download & off-thread decode all 15 NASA/Cassini 2K WebP planet textures
  //   2) Pre-mount & GPU-compile GalacticMainStage quietly in background so the
  //      solar-system-to-space transition has ZERO stutter or shader hitch!
  //   3) Warm secondary chunks (PlanetPages, BlackHoleShaderStage, NewWorldFinale) & thumbs.
  // =========================================================================
  useEffect(() => {
    const boot = typeof window !== 'undefined' ? window.__SPACE_BOOT__ : null
    if (!loadingActive) {
      boot?.finish?.()
      return undefined
    }

    let cancelled = false
    let finished = false

    // Start 15-planet 2K WebP stream immediately in background (non-blocking for starport!)
    preloadPlanetTextures((ratio) => {
      boot?.setTextureRatio?.(ratio)
    }).then(() => {
      boot?.setTextureRatio?.(1)
    })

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
        }, 300)
      }
      if (boot?.finish) {
        boot.finish(startReveal)
      } else {
        startReveal()
      }
    }

    let rafId = 0
    const startedAt = performance.now()
    const tick = () => {
      if (cancelled || finished) return
      if (openingPrewarmedRef.current || performance.now() - startedAt > 900) {
        boot?.setGpuStep?.(1)
        finishPhase1()
        return
      }
      const pct = Math.min(95, Math.round(40 + ((performance.now() - startedAt) / 900) * 55))
      setLoadProgress((prev) => (pct > prev ? pct : prev))
      rafId = window.requestAnimationFrame(tick)
    }
    rafId = window.requestAnimationFrame(tick)

    return () => {
      cancelled = true
      window.cancelAnimationFrame(rafId)
    }
  }, [loadingActive])

  // Quietly pre-mount & GPU-prewarm GalacticMainStage during the opening starport
  // phase (around t = 1.6s, long before the solar-to-space transition at t ~ 13s)
  // so handoff into outer space is 100% stutter-free!
  useEffect(() => {
    if (!introPlaying || stageMounted) return undefined
    let cancelled = false
    const timer = window.setTimeout(() => {
      if (!cancelled) setStageMounted(true)
    }, 1600)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [introPlaying, stageMounted])

  // Background Phase 2: Once opening playback begins, warm secondary route chunks,
  // UI thumbnails, and NewWorldFinale handwriting video without competing with first frame.
  useEffect(() => {
    if (loadingActive && !introPlaying) return undefined
    if (phase2StartedRef.current) return undefined
    phase2StartedRef.current = true
    let aborted = false
    const timer = window.setTimeout(async () => {
      const baseUrl = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/')
      // Wait for planet textures to finish before downloading secondary UI media
      await preloadPlanetTextures().catch(() => {})
      if (aborted) return

      import('./PlanetPages').catch(() => {})
      import('./BlackHoleShaderStage').catch(() => {})
      import('./NewWorldFinale').catch(() => {})

      const uiThumbs = [
        `${baseUrl}projects/nengwan/icon.png`,
        ...nengwanGamesAssets.map((g) => g.image),
        ...Object.values(certificateAssetsById).map((c) => c.thumb),
      ].filter(Boolean)
      uiThumbs.forEach((src) => {
        const img = new Image()
        img.decoding = 'async'
        if ('fetchPriority' in img) img.fetchPriority = 'low'
        img.src = src
      })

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
    }, 900)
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
            onPortalOpen={() => {
              setStageMounted(true)
              setStageLive(true)
            }}
            onComplete={() => {
              setStageMounted(true)
              setStageLive(true)
              setIntroPlaying(false)
              // Defer WebGL teardown until the space stage has cleanly settled (zero frame drop!)
              const cleanup = () => setIntroMounted(false)
              if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
                window.setTimeout(() => window.requestIdleCallback(cleanup, { timeout: 1200 }), 450)
              } else {
                window.setTimeout(cleanup, 900)
              }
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
