import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Globe, Menu, Music, Volume2, X } from 'lucide-react'

import ClickSpark from './components/ClickSpark'
import Noise from './components/Noise'

import { AmbientChordPlayer } from './AmbientAudio'
import CursorLens from './CursorLens'
import GalacticMainStage, { GALACTIC_DESTINATIONS } from './GalacticMainStage'
import OpeningMotion from './OpeningMotion'
import { preloadPrimaryPlanetTextures } from './RealisticCosmos'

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

  const [introActive, setIntroActive] = useState(() => {
    if (typeof window === 'undefined') return false
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  const [stageWoken, setStageWoken] = useState(() => !introActive)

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
    // Immediately start downloading & decoding 2K WebP planet textures at t=0ms during the opening prelude
    preloadPrimaryPlanetTextures()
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

  useEffect(() => {
    if (!stageWoken) return undefined
    const timer = window.setTimeout(() => {
      import('./NewWorldFinale')
      import('./PlanetPages')
      import('./BlackHoleShaderStage')
    }, 900)
    return () => window.clearTimeout(timer)
  }, [stageWoken])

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

  // Wake GalacticMainStage as soon as isExitingPlanet starts so the starfield glides live underneath the fade-out!
  const galaxyPaused = !stageWoken || (activePlanetId !== null && !isExitingPlanet)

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
        {introActive && (
          <OpeningMotion
            copy={copy.opening}
            onPortalOpen={() => setStageWoken(true)}
            onComplete={() => {
              setStageWoken(true)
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

        {stageWoken && (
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
