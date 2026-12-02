import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Globe, Menu, Music, Volume2, X } from 'lucide-react'

import ClickSpark from './components/ClickSpark'
import Noise from './components/Noise'

import { AmbientChordPlayer } from './AmbientAudio'
import CursorLens from './CursorLens'
import GalacticMainStage, { GALACTIC_DESTINATIONS } from './GalacticMainStage'
import OpeningMotion from './OpeningMotion'
import { preloadPlanetTextures } from './RealisticCosmos'

const PlanetStandalonePage = lazy(() => import('./PlanetPages'))
const NewWorldFinale = lazy(() => import('./NewWorldFinale'))
const PaperPreview = lazy(() => import('./PaperPreview'))
const CertificateQuickLook = lazy(() => import('./CertificateQuickLook'))

import {
  copyByLanguage,
  languageOptions,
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
  const stagePrewarmedRef = useRef(false)

  const [introActive, setIntroActive] = useState(false)
  // Mount the galactic stage IMMEDIATELY behind the pure-black preloader so WebGL,
  // 18.5k starfield, every planet mesh, solar orrery, and shader compilation all
  // execute aggressively during the black progress-bar screen!
  const [stageMounted] = useState(true)
  // Becomes true when the ship actually departs: only then does the 60fps loop run.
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

  // Phase 1: Full-screen pure-black progress bar BEFORE "SketchySaturn92".
  // Aggressively preloads space content (15 planetary textures + 5 route chunks +
  // GalacticMainStage WebGL scene & shaders) behind a pure #000000 screen, then
  // reveals OpeningMotion ("SketchySaturn92" -> edge-walking animals -> liftoff)
  // while any remaining textures finish seamlessly in the background.
  useEffect(() => {
    if (!loadingActive) return undefined

    let cancelled = false
    let textureRatio = 0
    let chunksLoaded = 0
    const totalChunks = 5
    let finished = false
    const startMs = performance.now()

    preloadPlanetTextures((ratio) => {
      textureRatio = ratio
    })

    const bumpChunk = () => {
      chunksLoaded += 1
    }
    import('./NewWorldFinale').then(bumpChunk).catch(bumpChunk)
    import('./PlanetPages').then(bumpChunk).catch(bumpChunk)
    import('./BlackHoleShaderStage').then(bumpChunk).catch(bumpChunk)
    import('./PaperPreview').then(bumpChunk).catch(bumpChunk)
    import('./CertificateQuickLook').then(bumpChunk).catch(bumpChunk)

    const finishLoading = () => {
      if (finished || cancelled) return
      finished = true
      setLoadProgress(100)
      // Mount OpeningMotion behind the pure-black loader right as it hits 100%,
      // then fade out the black screen cleanly to reveal SketchySaturn92 solo!
      setIntroActive(true)
      window.setTimeout(() => {
        if (!cancelled) setLoadingFading(true)
      }, 90)
      window.setTimeout(() => {
        if (!cancelled) setLoadingActive(false)
      }, 560)
    }

    let rafId = 0
    const tick = () => {
      if (cancelled || finished) return
      const elapsed = performance.now() - startMs
      const stageScore = stagePrewarmedRef.current ? 1 : Math.min(0.8, elapsed / 1200)
      const chunkScore = chunksLoaded / totalChunks
      const realWeighted = textureRatio * 0.65 + stageScore * 0.2 + chunkScore * 0.15
      const timeCreep = Math.min(0.9, (elapsed / 3000) * 0.9)
      const target = Math.min(99, Math.round(Math.max(realWeighted * 100, timeCreep * 100)))
      setLoadProgress((prev) => (target > prev ? target : prev))

      const allReady =
        textureRatio >= 1 && stagePrewarmedRef.current && chunksLoaded >= totalChunks && elapsed >= 1150
      const strongReady = realWeighted >= 0.62 && elapsed >= 2300
      const maxElapsed = elapsed >= 3100

      if (allReady || strongReady || maxElapsed) {
        finishLoading()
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

        {introActive && (
          <OpeningMotion
            copy={copy.opening}
            onPortalOpen={() => setStageLive(true)}
            onComplete={() => {
              setStageLive(true)
              setIntroActive(false)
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
        </Suspense>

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
