import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  Boxes,
  Clapperboard,
  FileText,
  Film,
  FolderGit2,
  Gamepad2,
  Globe,
  Layers,
  Palette,
  Plug,
  Radio,
  Sparkles,
  Swords,
  Terminal,
} from 'lucide-react'
import GlareHover from './components/GlareHover'
const BlackHoleShaderStage = lazy(() => import('./BlackHoleShaderStage'))
import { certificateAssetsById, nengwanGamesAssets } from './data/portfolioCopy'
import './PlanetPages.css'

const PLUTO_PLATFORM_ICONS = {
  xhs: Sparkles,
  bilibili: Clapperboard,
  douyin: Film,
  wechat: BookOpen,
  youtube: Globe,
}

const PROJECT_ICON_MAP = {
  'mini-codex': Terminal,
  'antigravity-proxy-macos': Plug,
  qboard: Layers,
  'seven-day-directive': Swords,
  'backpack-battles': Boxes,
  'pompompurin-shop': Palette,
  'ucl-msc-2026': BookOpen,
  'ucl-bsc-2025': FileText,
}

const SATURN_CATEGORIES = [
  {
    id: 'games',
    icon: Gamepad2,
    fallbackLabel: '个人游戏',
    slotIds: ['app', 'seven-day-directive', 'backpack-battles', 'pompompurin-shop'],
  },
  {
    id: 'tools',
    icon: Terminal,
    fallbackLabel: '开发工具',
    slotIds: ['mini-codex', 'antigravity-proxy-macos', 'qboard'],
  },
  {
    id: 'research',
    icon: BookOpen,
    fallbackLabel: '科研成果',
    slotIds: ['ucl-msc-2026', 'ucl-bsc-2025'],
  },
]

export default function PlanetStandalonePage({
  planetId,
  copy,
  paperPreviewCopy,
  isExiting = false,
  onUndock,
  onOpenPaper,
  onOpenCertificate,
}) {
  const sectionRef = useRef(null)

  const [expandedYear, setExpandedYear] = useState('2026')
  const [buildsCategory, setBuildsCategory] = useState('games')
  const [buildsSlot, setBuildsSlot] = useState('app')
  const [activeGameIdx, setActiveGameIdx] = useState(0)
  const [plutoChannel, setPlutoChannel] = useState('all')

  const timelineYears = useMemo(() => copy.timeline?.years || [], [copy.timeline?.years])
  const standaloneProjects = useMemo(
    () => copy.builds?.projects || [],
    [copy.builds?.projects],
  )

  const nengwanShelf = useMemo(
    () =>
      (copy.builds.app?.games || []).map((g, idx) => ({
        ...nengwanGamesAssets[idx],
        ...g,
      })),
    [copy.builds.app?.games],
  )

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (document.querySelector('.certificate-quicklook, .paper-preview')) return
        onUndock?.(true)
        return
      }
      if (planetId === 'blackhole') return

      if (planetId === 'jupiter' && timelineYears.length > 0) {
        if (e.key === 'ArrowLeft') {
          setExpandedYear((prev) => {
            const curIdx = timelineYears.findIndex((y) => y.year === prev)
            const nextIdx = curIdx <= 0 ? timelineYears.length - 1 : curIdx - 1
            return timelineYears[nextIdx].year
          })
        } else if (e.key === 'ArrowRight') {
          setExpandedYear((prev) => {
            const curIdx = timelineYears.findIndex((y) => y.year === prev)
            const nextIdx =
              curIdx < 0 || curIdx >= timelineYears.length - 1 ? 0 : curIdx + 1
            return timelineYears[nextIdx].year
          })
        }
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onUndock, planetId, timelineYears])

  const activeTimelineYearObj = useMemo(
    () => timelineYears.find((y) => y.year === expandedYear) || null,
    [expandedYear, timelineYears],
  )

  const activeStandaloneProject = useMemo(
    () => standaloneProjects.find((p) => p.id === buildsSlot) || null,
    [buildsSlot, standaloneProjects],
  )

  const currentSaturnCategory = useMemo(
    () => SATURN_CATEGORIES.find((cat) => cat.id === buildsCategory) || SATURN_CATEGORIES[0],
    [buildsCategory],
  )

  const visibleSaturnProjects = useMemo(
    () =>
      standaloneProjects.filter((proj) => currentSaturnCategory.slotIds.includes(proj.id)),
    [currentSaturnCategory, standaloneProjects],
  )

  const handleSelectBuildsCategory = (cat) => {
    setBuildsCategory(cat.id)
    if (!cat.slotIds.includes(buildsSlot)) {
      setBuildsSlot(cat.slotIds[0])
    }
  }

  // Preload & pre-decode full-res certificate images as soon as Jupiter opens
  // so clicking any award pops up the high-res image instantaneously!
  useEffect(() => {
    if (planetId !== 'jupiter') return
    Object.values(certificateAssetsById).forEach((asset) => {
      if (!asset?.image) return
      const img = new Image()
      img.src = asset.image
      img.decode?.().catch(() => {})
    })
  }, [planetId])

  const handleOpenProof = (event, proof) => {
    event.preventDefault()
    const asset = certificateAssetsById[proof.certId]
    if (!asset) return
    const imgEl = event.currentTarget.querySelector('img') || event.currentTarget
    const rect = imgEl.getBoundingClientRect()
    onOpenCertificate?.({
      ...asset,
      title: proof.title || proof.label,
      sourceElement: imgEl,
      sourceRect: {
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      },
    })
  }

  return (
    <section
      ref={sectionRef}
      className={`planet-page planet-page--${planetId}${isExiting ? ' is-departing' : ''}`}
      key={planetId}
    >
      {planetId !== 'blackhole' && (
        <>
          <div className="planet-page__horizon" aria-hidden="true" />
          <div className="planet-page__grid" aria-hidden="true" />
          <div className="planet-page__bottom-scrim" aria-hidden="true" />
        </>
      )}

      {/* ====================================================================
          01 · MARS — 自我介绍 / 关于我
          ==================================================================== */}
      {planetId === 'mars' && copy.about && (
        <div className="planet-body mars-editorial-wrap">
          <h1 className="mars-ed-h1">{copy.about.headline}</h1>

          <div className="mars-ed-grid">
            <section className="mars-ed-card" aria-label={copy.about.headline}>
              <div className="mars-ed-art" aria-hidden="true">
                <i>{copy.about.card.monogram}</i>
              </div>
              <h2>
                {copy.about.card.nameLocal}{' '}
                <span className="mars-ed-name-en">{copy.about.card.nameEn}</span>
              </h2>
              <p className="mars-ed-handle">{copy.about.card.handle}</p>
              <div className="mars-ed-details">
                {copy.about.card.metaLines.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </div>
            </section>

            <section className="mars-ed-rows">
              <h2>{copy.about.interestsTitle}</h2>
              <dl className="mars-ed-interests">
                {copy.about.interests.map((item) => (
                  <div key={item.term}>
                    <dt>{item.term}</dt>
                    <dd>{item.desc}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>

          <section className="mars-ed-note">
            <h2>{copy.about.noteTitle}</h2>
            <div className="mars-ed-note__body">
              {copy.about.noteParagraphs.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ====================================================================
          02 · JUPITER — 我的时间线 / 成长时间线
          ==================================================================== */}
      {planetId === 'jupiter' && copy.timeline && (
        <div className="planet-body jup-tl-wrap">
          <h1 className="jup-tl-h1">{copy.timeline.headline}</h1>
          <p className="jup-tl-intro">{copy.timeline.intro}</p>

          <section className="jup-tl-track" aria-label={copy.timeline.headline}>
            <div className="jup-tl-axis-scroll">
              <div className="jup-tl-chart">
                <div className="jup-tl-axis">
                  {timelineYears.map((yr) => {
                    const isExpanded = expandedYear === yr.year
                    return (
                      <button
                        key={yr.year}
                        type="button"
                        className="jup-tl-node"
                        aria-expanded={isExpanded}
                        aria-controls={`jup-year-${yr.year}`}
                        onClick={() =>
                          setExpandedYear((prev) => (prev === yr.year ? null : yr.year))
                        }
                      >
                        {yr.year}
                      </button>
                    )
                  })}
                </div>

                {activeTimelineYearObj && (
                  <ul
                    key={activeTimelineYearObj.year}
                    id={`jup-year-${activeTimelineYearObj.year}`}
                    className={`jup-tl-branches${activeTimelineYearObj.left ? ' is-left' : ''}`}
                    style={{ '--anchor': activeTimelineYearObj.anchor }}
                  >
                    {activeTimelineYearObj.items.map((item, idx) => (
                      <li
                        key={item.title}
                        style={{ '--delay': `${Math.min(idx * 120, 560)}ms` }}
                      >
                        <span>
                          <strong>{item.title}</strong>
                          <small>
                            {item.body}
                            {item.links?.length > 0 && (
                              <span className="jup-tl-links">
                                {item.links.map((lnk) =>
                                  lnk.paperKey && paperPreviewCopy?.[lnk.paperKey] ? (
                                    <button
                                      key={lnk.label}
                                      type="button"
                                      className="jup-tl-inline-btn"
                                      onClick={() =>
                                        onOpenPaper?.(paperPreviewCopy[lnk.paperKey])
                                      }
                                    >
                                      <FileText size={12} />
                                      <em>{lnk.label}</em>
                                    </button>
                                  ) : (
                                    <a
                                      key={lnk.label}
                                      href={lnk.href}
                                      target="_blank"
                                      rel="noreferrer"
                                    >
                                      {lnk.label}
                                    </a>
                                  ),
                                )}
                              </span>
                            )}
                          </small>

                          {item.proofs?.length > 0 && (
                            <span className="jup-tl-proofs">
                              {item.proofs.map((proof) => {
                                const asset = certificateAssetsById[proof.certId]
                                if (!asset) return null
                                return (
                                  <a
                                    key={proof.certId}
                                    className="jup-tl-proof"
                                    href={asset.href}
                                    onClick={(e) => handleOpenProof(e, proof)}
                                  >
                                    <img
                                      src={asset.thumb}
                                      width="54"
                                      height="38"
                                      alt=""
                                      decoding="sync"
                                    />
                                    <em>{proof.label} ↗</em>
                                  </a>
                                )
                              })}
                            </span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ====================================================================
          03 · SATURN — AI 与独立作品 (Every GitHub project split out individually!)
          ==================================================================== */}
      {planetId === 'saturn' && (
        <div className="planet-body pluto-layout">
          <aside className="pluto-rail">
            <div className="pluto-rail__head">
              <h1 className="pluto-rail__title">{copy.builds.headline}</h1>
              {copy.builds.profileHref && (
                <a
                  href={copy.builds.profileHref}
                  target="_blank"
                  rel="noreferrer"
                  className="pluto-rail__gh-link"
                >
                  <FolderGit2 size={13} />
                  <span>{copy.builds.profileLabel || 'GitHub'}</span>
                  <ArrowUpRight size={12} />
                </a>
              )}
            </div>

            <div className="saturn-cat-tabs" role="tablist" aria-label={copy.builds.headline}>
              {SATURN_CATEGORIES.map((cat) => {
                const CatIcon = cat.icon
                const isActive = buildsCategory === cat.id
                const count = cat.slotIds.filter(
                  (id) => id === 'app' || standaloneProjects.some((p) => p.id === id),
                ).length
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`saturn-cat-tab${isActive ? ' is-active' : ''}`}
                    onClick={() => handleSelectBuildsCategory(cat)}
                  >
                    <CatIcon size={13} />
                    <span>{copy.builds.categories?.[cat.id] || cat.fallbackLabel}</span>
                    <em className="saturn-cat-tab__count">{count}</em>
                  </button>
                )
              })}
            </div>

            <div className="pluto-slot-list">
              {currentSaturnCategory.slotIds.includes('app') && (
                <button
                  type="button"
                  className={`pluto-slot-btn${buildsSlot === 'app' ? ' is-active' : ''}`}
                  onClick={() => setBuildsSlot('app')}
                >
                  <Gamepad2 size={15} />
                  <span>{copy.galaxyHud.plutoSlotApp}</span>
                </button>
              )}

              {visibleSaturnProjects.map((proj) => {
                const IconComp = PROJECT_ICON_MAP[proj.id] || FolderGit2
                return (
                  <button
                    key={proj.id}
                    type="button"
                    className={`pluto-slot-btn${buildsSlot === proj.id ? ' is-active' : ''}`}
                    onClick={() => setBuildsSlot(proj.id)}
                  >
                    <IconComp size={15} />
                    <span>{proj.navLabel}</span>
                  </button>
                )
              })}
            </div>
          </aside>

          <div className="pluto-stage">
            {buildsSlot === 'app' && (
              <div className="pluto-app-panel">
                <div className="pluto-app-panel__top">
                  <div className="nengwan-brand">
                    <img
                      src={`${(import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/')}projects/nengwan/icon.png`}
                      alt={copy.builds.appTitle}
                      className="nengwan-brand__icon"
                      decoding="sync"
                    />
                    <div>
                      <span className="nengwan-brand__eyebrow">{copy.builds.appBadge}</span>
                      <div className="nengwan-titles">
                        <h3>{copy.builds.appTitle}</h3>
                        <span>{copy.builds.appEnTitle}</span>
                      </div>
                    </div>
                  </div>

                  <div className="work-actions">
                    <GlareHover borderRadius="999px" glareColor="#ffffff" glareOpacity={0.35}>
                      <a
                        href={copy.builds.app?.primaryHref}
                        target="_blank"
                        rel="noreferrer"
                        className="studio-btn studio-btn--primary"
                      >
                        <Gamepad2 size={15} />
                        <span>{copy.builds.app?.primaryCta}</span>
                        <ArrowUpRight size={14} />
                      </a>
                    </GlareHover>
                    <a
                      href={copy.builds.app?.secondaryHref}
                      target="_blank"
                      rel="noreferrer"
                      className="studio-btn studio-btn--glass"
                    >
                      <span>{copy.builds.app?.secondaryCta}</span>
                      <ArrowUpRight size={14} />
                    </a>
                    <a
                      href={copy.builds.app?.testflightHref}
                      target="_blank"
                      rel="noreferrer"
                      className="studio-btn studio-btn--subtle"
                    >
                      <span>{copy.builds.app?.testflightCta}</span>
                    </a>
                  </div>
                </div>

                <p className="pluto-app-lead">{copy.builds.appLead}</p>

                <div className="nengwan-shelf__cards">
                  {nengwanShelf.map((game, idx) => (
                    <button
                      key={game.id || game.title}
                      type="button"
                      className={`nengwan-game-card${idx === activeGameIdx ? ' is-focused' : ''}`}
                      onClick={() => setActiveGameIdx(idx)}
                      onPointerEnter={() => setActiveGameIdx(idx)}
                    >
                      <div className="nengwan-game-card__art">
                        <img src={game.image} alt={game.title} decoding="sync" />
                      </div>
                      <div className="nengwan-game-card__meta">
                        <strong>{game.title}</strong>
                        <span>{game.caption}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeStandaloneProject && (
              <article className="saturn-proj-detail" key={activeStandaloneProject.id}>
                <div className="saturn-proj-detail__head">
                  <div>
                    <span className="pluto-ai-badge">{activeStandaloneProject.badge}</span>
                    <h2>{activeStandaloneProject.title}</h2>
                  </div>

                  <div className="saturn-proj-detail__actions">
                    {activeStandaloneProject.liveHref && (
                      <a
                        href={activeStandaloneProject.liveHref}
                        target="_blank"
                        rel="noreferrer"
                        className="studio-btn studio-btn--primary"
                      >
                        <span>{activeStandaloneProject.liveLabel}</span>
                        <ArrowUpRight size={14} />
                      </a>
                    )}

                    {activeStandaloneProject.paperKey &&
                      paperPreviewCopy?.[activeStandaloneProject.paperKey] && (
                        <button
                          type="button"
                          className="studio-btn studio-btn--primary"
                          onClick={() =>
                            onOpenPaper?.(paperPreviewCopy[activeStandaloneProject.paperKey])
                          }
                        >
                          <FileText size={14} />
                          <span>{activeStandaloneProject.paperLabel}</span>
                        </button>
                      )}

                    <a
                      href={activeStandaloneProject.repoHref}
                      target="_blank"
                      rel="noreferrer"
                      className="studio-btn studio-btn--glass"
                    >
                      <FolderGit2 size={14} />
                      <span>{activeStandaloneProject.repoLabel}</span>
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                </div>

                <p className="saturn-proj-detail__body">{activeStandaloneProject.body}</p>

                {activeStandaloneProject.highlights?.length > 0 && (
                  <ul className="saturn-proj-detail__list">
                    {activeStandaloneProject.highlights.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                )}

                {activeStandaloneProject.tags?.length > 0 && (
                  <div className="work-tags">
                    {activeStandaloneProject.tags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </div>
                )}
              </article>
            )}
          </div>
        </div>
      )}

      {/* ====================================================================
          04 · PLUTO — 灵感信号台 · 自媒体与创意频道 (Data-Driven Media Hub)
          ==================================================================== */}
      {planetId === 'pluto' && (() => {
        const media = copy.plutoMedia || {}
        const platforms = media.platforms || []
        const allItems = media.items || []
        const visibleItems =
          plutoChannel === 'all'
            ? allItems
            : allItems.filter((item) => (item.platformIds || []).includes(plutoChannel))

        return (
          <div className="planet-body pluto-media-wrap">
            <div className="pluto-media-shell">
              <header className="pluto-media-hero">
                <div className="pluto-media-hero__copy">
                  <span className="pluto-media-eyebrow">
                    <Radio size={12} />
                    <span>{media.eyebrow || 'PLUTO · 39.48 AU · CREATIVE DISPATCH'}</span>
                  </span>
                  <h1 className="pluto-media-title">{media.title || '灵感信号台 · 自媒体与创意频道'}</h1>
                  <p className="pluto-media-subtitle">{media.subtitle}</p>
                </div>
                {media.statusBadge && (
                  <div className="pluto-media-status">
                    <span className="pluto-media-status__dot" aria-hidden="true" />
                    <span>{media.statusBadge}</span>
                  </div>
                )}
              </header>

              <div className="pluto-channels" role="tablist" aria-label={media.platformsLabel || '发布阵地'}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={plutoChannel === 'all'}
                  className={`pluto-channel-pill pluto-channel-pill--all${plutoChannel === 'all' ? ' is-active' : ''}`}
                  onClick={() => setPlutoChannel('all')}
                >
                  <Radio size={14} />
                  <span>{media.allPlatformsLabel || '全部频段'}</span>
                </button>

                {platforms.map((plat) => {
                  const Icon = PLUTO_PLATFORM_ICONS[plat.id] || Sparkles
                  const isActive = plutoChannel === plat.id
                  const isLive = Boolean(plat.href)
                  return (
                    <div
                      key={plat.id}
                      className={`pluto-channel-pill${isActive ? ' is-active' : ''}${isLive ? ' is-live' : ''}`}
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className="pluto-channel-pill__main"
                        onClick={() => setPlutoChannel(isActive ? 'all' : plat.id)}
                      >
                        <Icon size={14} />
                        <span className="pluto-channel-pill__text">
                          <strong>{plat.name}</strong>
                          <small>{plat.format}</small>
                        </span>
                        {!isLive && (
                          <em className="pluto-channel-pill__badge">
                            {plat.status || media.comingSoonLabel || '筹备中'}
                          </em>
                        )}
                      </button>
                      {isLive && (
                        <a
                          href={plat.href}
                          target="_blank"
                          rel="noreferrer"
                          className="pluto-channel-pill__ext"
                          title={media.liveLabel || '前往主页'}
                          aria-label={`${plat.name} ${media.liveLabel || ''}`}
                        >
                          <ArrowUpRight size={13} />
                        </a>
                      )}
                    </div>
                  )
                })}
              </div>

              {visibleItems.length > 0 ? (
                <div className="pluto-dispatch-grid">
                  {visibleItems.map((item, idx) => {
                    const hasLink = Boolean(item.href)
                    const CardTag = hasLink ? 'a' : 'article'
                    const cardProps = hasLink
                      ? { href: item.href, target: '_blank', rel: 'noreferrer' }
                      : {}
                    return (
                      <CardTag
                        key={item.id}
                        className={`pluto-dispatch-card${hasLink ? ' is-clickable' : ''}`}
                        {...cardProps}
                      >
                        <div className="pluto-dispatch-card__visual">
                          {item.cover ? (
                            <img src={item.cover} alt={item.title} loading="lazy" />
                          ) : (
                            <div className="pluto-dispatch-art" aria-hidden="true">
                              <svg viewBox="0 0 320 180" fill="none">
                                <circle
                                  cx={160 + (idx - 1) * 28}
                                  cy="92"
                                  r="52"
                                  stroke="rgba(136, 196, 255, 0.28)"
                                  strokeWidth="1"
                                />
                                <ellipse
                                  cx="160"
                                  cy="92"
                                  rx="116"
                                  ry="26"
                                  transform={`rotate(${-14 + idx * 12} 160 92)`}
                                  stroke="rgba(229, 201, 155, 0.34)"
                                  strokeDasharray="3 5"
                                  strokeWidth="1"
                                />
                                <circle
                                  cx={224 - idx * 32}
                                  cy={68 + idx * 18}
                                  r="4.5"
                                  fill="rgba(136, 196, 255, 0.82)"
                                />
                              </svg>
                            </div>
                          )}
                          <span className="pluto-dispatch-code">{item.code}</span>
                          {item.status && <span className="pluto-dispatch-state">{item.status}</span>}
                        </div>

                        <div className="pluto-dispatch-card__body">
                          <span className="pluto-dispatch-format">{item.formatLabel}</span>
                          <h2 className="pluto-dispatch-title">{item.title}</h2>
                          <p className="pluto-dispatch-summary">{item.summary}</p>
                          <div className="pluto-dispatch-footer">
                            <div className="pluto-dispatch-tags">
                              {(item.tags || []).map((tag) => (
                                <span key={tag} className="pluto-dispatch-tag">
                                  {tag}
                                </span>
                              ))}
                            </div>
                            {hasLink && (
                              <span className="pluto-dispatch-open">
                                <span>{media.openItemLabel || '查看作品'}</span>
                                <ArrowUpRight size={13} />
                              </span>
                            )}
                          </div>
                        </div>
                      </CardTag>
                    )
                  })}
                </div>
              ) : (
                <div className="pluto-dispatch-empty">
                  <p>{media.emptyFilterHint}</p>
                </div>
              )}
            </div>
          </div>
        )
      })()}

      {/* ====================================================================
          HIDDEN EASTER EGG PAGE — EVENT HORIZON + RELATIVISTIC FREEFALL (SCHEME B)
          ==================================================================== */}
      {planetId === 'blackhole' && (
        <Suspense fallback={null}>
          <BlackHoleShaderStage hudCopy={copy.blackHoleHud} paused={isExiting} />
        </Suspense>
      )}
    </section>
  )
}
