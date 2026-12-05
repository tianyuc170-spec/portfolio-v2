import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { MOTION_CONFIG } from '../config/motion.ts'
import { useLightbox } from '../context/LightboxContext.tsx'
import { SITE } from '../data/site.ts'
import { TOTAL_WORKS, categories } from '../data/works.ts'
import { gsap, SplitText, useGSAP } from '../lib/gsap.ts'
import { HERO_ITEMS, heroBridge } from '../webgl/heroBridge.ts'

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const h1Ref = useRef<HTMLHeadingElement>(null)
  const countRef = useRef<HTMLSpanElement>(null)
  const enSubRef = useRef<HTMLParagraphElement>(null)
  const copyTimerRef = useRef<number | undefined>(undefined)
  const [copied, setCopied] = useState(false)
  const dragStateRef = useRef({
    active: false,
    pointerId: -1,
    lastX: 0,
    movedDist: 0,
  })

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const handleCopyWechat = async () => {
    try {
      await navigator.clipboard.writeText(SITE.wechat)
      setCopied(true)
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false)
      }, 1600)
    } catch {
      // Clipboard API unavailable in non-secure context; ignore silently
    }
  }

  const { open } = useLightbox()
  const heroState = useSyncExternalStore(
    heroBridge.subscribe,
    heroBridge.getSnapshot,
    heroBridge.getSnapshot,
  )

  const activeHeroItem = HERO_ITEMS[heroState.focusedIndex] ?? HERO_ITEMS[0]
  const hoveredHeroItem =
    heroState.hoveredIndex !== null ? HERO_ITEMS[heroState.hoveredIndex] : null

  useGSAP(
    () => {
      const root = sectionRef.current
      const h1 = h1Ref.current
      const countEl = countRef.current
      const enSub = enSubRef.current
      if (!root || !h1 || !countEl || !enSub) return

      const mm = gsap.matchMedia()
      mm.add(
        {
          isDesktop: MOTION_CONFIG.media.desktop,
          reduceMotion: MOTION_CONFIG.media.reduceMotion,
        },
        (ctx) => {
          const { isDesktop, reduceMotion } = ctx.conditions as {
            isDesktop: boolean
            reduceMotion: boolean
          }

          if (reduceMotion) {
            countEl.textContent = String(TOTAL_WORKS).padStart(2, '0')
            return
          }

          const metaEls = root.querySelectorAll('[data-hero-meta]')
          const zhLines = root.querySelectorAll('[data-hero-line]')
          const cueEls = root.querySelectorAll('[data-hero-cue]')
          const wordSplit = SplitText.create('.hero-word', { type: 'chars' })
          const subSplit = SplitText.create(enSub, {
            type: 'lines',
            mask: 'lines',
          })

          const counter = { value: 0 }
          const tl = gsap.timeline()

          tl.from(metaEls, {
            y: 12,
            opacity: 0,
            stagger: 0.08,
            duration: MOTION_CONFIG.duration.fade,
            ease: MOTION_CONFIG.ease.soft,
          })
            .from(
              wordSplit.chars,
              {
                yPercent: 120,
                stagger: MOTION_CONFIG.stagger.chars,
                duration: MOTION_CONFIG.duration.heroChars,
                ease: MOTION_CONFIG.ease.reveal,
              },
              0.12,
            )
            .to(
              counter,
              {
                value: TOTAL_WORKS,
                duration: 1.2,
                ease: MOTION_CONFIG.ease.reveal,
                onUpdate: () => {
                  countEl.textContent = String(
                    Math.round(counter.value),
                  ).padStart(2, '0')
                },
              },
              0.25,
            )
            .from(
              zhLines,
              {
                yPercent: 115,
                stagger: MOTION_CONFIG.stagger.lines,
                duration: MOTION_CONFIG.duration.heroLines,
                ease: MOTION_CONFIG.ease.reveal,
              },
              0.42,
            )
            .from(
              subSplit.lines,
              {
                yPercent: 115,
                stagger: MOTION_CONFIG.stagger.lines,
                duration: MOTION_CONFIG.duration.heroLines,
                ease: MOTION_CONFIG.ease.reveal,
              },
              0.52,
            )
            .from(
              cueEls,
              {
                y: 16,
                opacity: 0,
                duration: MOTION_CONFIG.duration.fade,
                ease: MOTION_CONFIG.ease.soft,
              },
              0.72,
            )

          if (isDesktop) {
            gsap.to(h1, {
              yPercent: -18,
              opacity: 0.25,
              ease: 'none',
              scrollTrigger: {
                trigger: root,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            })
          }
        },
      )
    },
    { scope: sectionRef },
  )

  const handlePointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    if (!heroState.webglActive) return
    if (e.button !== 0) return
    const target = e.target as HTMLElement | null
    if (target?.closest('button, a')) return

    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      lastX: e.clientX,
      movedDist: 0,
    }
    heroBridge.setDragging(true)
  }

  const handlePointerMove = (e: ReactPointerEvent<HTMLElement>) => {
    const ds = dragStateRef.current
    if (!ds.active || ds.pointerId !== e.pointerId) return
    const dx = e.clientX - ds.lastX
    ds.lastX = e.clientX
    ds.movedDist += Math.abs(dx)

    const width = Math.max(1, window.innerWidth)
    heroBridge.addDragDelta(
      (dx / width) * MOTION_CONFIG.webgl.heroDragSensitivity,
    )
  }

  const handlePointerEnd = (e: ReactPointerEvent<HTMLElement>) => {
    const ds = dragStateRef.current
    if (!ds.active || ds.pointerId !== e.pointerId) return
    const wasClick = ds.movedDist < 6
    ds.active = false
    ds.pointerId = -1
    heroBridge.setDragging(false)

    if (wasClick && hoveredHeroItem) {
      open(hoveredHeroItem.work.categoryId, hoveredHeroItem.indexInCategory)
    }
  }

  return (
    <section
      id="top"
      ref={sectionRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      data-cursor={hoveredHeroItem ? 'view' : undefined}
      data-cursor-label={hoveredHeroItem ? 'VIEW' : undefined}
      className="relative flex min-h-[84svh] flex-col justify-between bg-transparent px-[4vw] pt-22 pb-6 select-none md:pt-24 md:pb-7"
      style={{ touchAction: 'pan-y' }}
    >
      {/* Top Meta Row */}
      <div className="pointer-events-none relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <span
          data-hero-meta
          className="font-mono text-sm font-semibold tracking-[0.16em] text-fg uppercase md:text-base"
        >
          PORTFOLIO V2 — 2026
        </span>

        <div
          data-hero-meta
          className="pointer-events-auto flex flex-wrap items-center gap-3 md:gap-4"
        >
          <span className="flex items-center gap-2 text-xs font-medium text-fg/85 md:text-sm">
            <span
              className="animate-pulse-dot inline-block h-2 w-2 rounded-full bg-accent"
              aria-hidden="true"
            />
            {SITE.status}
          </span>

          <button
            type="button"
            data-cursor="link"
            onClick={handleCopyWechat}
            className="inline-flex items-center gap-2.5 bg-accent px-4 py-2 text-white shadow-sm transition-colors hover:bg-fg"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-4 w-4 shrink-0"
              aria-hidden="true"
            >
              <path d="M8.69 4C4.44 4 1 6.91 1 10.5c0 2.02 1.1 3.83 2.83 5.01L3.1 18l2.74-1.37c.9.25 1.86.37 2.85.37.24 0 .48-.01.72-.03A5.88 5.88 0 0 1 9 14.8c0-3.32 3.13-6 7-6 .38 0 .76.03 1.12.08C16.36 6.08 12.88 4 8.69 4Zm-2.5 5.2a.95.95 0 1 1 0-1.9.95.95 0 0 1 0 1.9Zm5 0a.95.95 0 1 1 0-1.9.95.95 0 0 1 0 1.9ZM16 10c-3.31 0-6 2.24-6 5s2.69 5 6 5c.73 0 1.43-.11 2.08-.31L20.5 21l-.57-2.06A4.72 4.72 0 0 0 22 15c0-2.76-2.69-5-6-5Zm-2 4.15a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Zm4 0a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Z" />
            </svg>
            <span className="font-mono text-sm font-semibold tracking-wide md:text-base">
              微信联系：{SITE.wechat}
            </span>
            <span className="bg-white/20 px-2 py-0.5 font-mono text-[11px] tracking-wider">
              {copied ? '已复制 ✓' : '点击复制'}
            </span>
          </button>
        </div>
      </div>

      {/* Main Display Anchor — layered cleanly against 3D curved WebGL gallery stage */}
      <div className="pointer-events-none relative z-10 mt-auto mb-4 py-6 md:py-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <h1
            ref={h1Ref}
            className="font-display text-[clamp(3.25rem,11.5vw,12.5rem)] leading-[0.84] font-semibold tracking-[-0.05em] text-fg uppercase"
          >
            <span className="block overflow-hidden pb-[0.04em]">
              <span className="hero-word block">TIANYUC</span>
            </span>
            <span className="block overflow-hidden pb-[0.04em]">
              <span className="hero-word inline-block">DESIGN</span>
              <sup className="ml-2 align-super font-mono text-[clamp(0.85rem,1.8vw,1.6rem)] font-normal tracking-[0.06em] text-accent">
                V2
              </sup>
            </span>
          </h1>

          <div
            data-hero-meta
            className="flex items-baseline gap-4 lg:flex-col lg:items-end lg:gap-1"
          >
            <span
              ref={countRef}
              className="font-mono text-[clamp(2.75rem,6vw,5.5rem)] leading-none font-light tracking-[-0.04em] text-fg"
            >
              {String(TOTAL_WORKS).padStart(2, '0')}
            </span>
            <span className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
              WORKS / {String(categories.length).padStart(2, '0')} DISCIPLINES
            </span>
          </div>
        </div>

        {/* Restrained Chinese Positioning + English Editorial Subline */}
        <div className="mt-8 grid grid-cols-1 gap-6 border-t border-line/70 pt-5 md:grid-cols-12">
          <div className="space-y-1.5 md:col-span-7">
            <p className="text-base font-medium text-fg md:text-xl">
              <span className="block overflow-hidden">
                <span className="block" data-hero-line>
                  {SITE.designer} — 个人视觉设计作品集
                </span>
              </span>
            </p>
            <p className="text-sm text-fg/85 md:text-base">
              <span className="block overflow-hidden">
                <span className="block" data-hero-line>
                  {SITE.tagline}
                </span>
              </span>
            </p>
            <p className="text-xs text-muted md:text-sm">
              <span className="block overflow-hidden">
                <span className="block" data-hero-line>
                  {SITE.services}
                </span>
              </span>
            </p>
          </div>

          <div className="md:col-span-5 md:flex md:items-end md:justify-end">
            <p
              ref={enSubRef}
              className="max-w-sm font-mono text-xs leading-relaxed tracking-[0.06em] text-muted md:text-right"
            >
              Visual identity, key visuals, spaces &amp; e-commerce — crafted with
              editorial precision.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Cue + Focused 3D Gallery Artwork HUD + Discipline Index */}
      <div
        data-hero-cue
        className="relative z-10 flex flex-wrap items-end justify-between gap-4 border-t border-line/60 pt-4"
      >
        <div className="pointer-events-none flex items-center gap-3">
          <span
            className="relative block h-8 w-[1px] overflow-hidden bg-line"
            aria-hidden="true"
          >
            <span className="animate-scroll-cue absolute inset-0 bg-accent" />
          </span>
          <div className="flex flex-col">
            <span className="font-mono text-[10px] tracking-[0.22em] text-fg uppercase">
              SCROLL
            </span>
            <span className="text-[11px] text-muted">向下浏览</span>
          </div>
        </div>

        {heroState.webglActive && activeHeroItem && (
          <div className="hidden items-center gap-3 border border-line/80 bg-canvas/85 px-3.5 py-2 backdrop-blur-xs md:flex">
            <button
              type="button"
              data-cursor="link"
              aria-label="上一件空间作品"
              onClick={() => heroBridge.stepBy(-1)}
              className="font-mono text-xs text-muted transition-colors hover:text-accent"
            >
              ←
            </button>
            <button
              type="button"
              data-cursor="view"
              onClick={() =>
                open(
                  activeHeroItem.work.categoryId,
                  activeHeroItem.indexInCategory,
                )
              }
              className="flex items-baseline gap-2.5 text-left transition-colors hover:text-accent"
            >
              <span className="font-mono text-[10px] tracking-[0.16em] text-accent uppercase">
                {activeHeroItem.categoryCode} ·{' '}
                {String(heroState.focusedIndex + 1).padStart(2, '0')}/
                {String(HERO_ITEMS.length).padStart(2, '0')}
              </span>
              <span className="max-w-[260px] truncate text-xs font-medium text-fg">
                {activeHeroItem.work.title}
              </span>
              <span className="font-mono text-[10px] tracking-[0.12em] text-muted uppercase">
                DRAG / VIEW ↗
              </span>
            </button>
            <button
              type="button"
              data-cursor="link"
              aria-label="下一件空间作品"
              onClick={() => heroBridge.stepBy(1)}
              className="font-mono text-xs text-muted transition-colors hover:text-accent"
            >
              →
            </button>
          </div>
        )}

        <div className="pointer-events-none hidden items-center gap-4 font-mono text-[11px] tracking-[0.16em] text-muted sm:flex">
          <span>01 — 05</span>
          <span className="text-fg/60">{SITE.location}</span>
        </div>
      </div>
    </section>
  )
}
