import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { MOTION_CONFIG } from '../config/motion.ts'
import { useLightbox, type LightboxState } from '../context/LightboxContext.tsx'
import { useSmoothScroll } from '../context/SmoothScrollContext.tsx'
import { getCategory, getWorksByCategory } from '../data/works.ts'
import { gsap, useGSAP } from '../lib/gsap.ts'

function LightboxDialog({ state }: { state: LightboxState }) {
  const { close, setIndex } = useLightbox()
  const { stop, start } = useSmoothScroll()

  const dialogRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const mediaWrapRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const isClosingRef = useRef(false)
  const reduceMotionRef = useRef(false)

  const items = getWorksByCategory(state.categoryId)
  const category = getCategory(state.categoryId)
  const count = items.length
  const safeIndex = count > 0 ? ((state.index % count) + count) % count : 0
  const work = items[safeIndex]

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(
        {
          reduceMotion: MOTION_CONFIG.media.reduceMotion,
        },
        (ctx) => {
          const { reduceMotion } = ctx.conditions as { reduceMotion: boolean }
          reduceMotionRef.current = reduceMotion
          if (reduceMotion) return

          if (backdropRef.current) {
            gsap.fromTo(
              backdropRef.current,
              { opacity: 0 },
              {
                opacity: 1,
                duration: MOTION_CONFIG.duration.lightboxIn,
                ease: MOTION_CONFIG.ease.soft,
              },
            )
          }

          if (panelRef.current) {
            gsap.fromTo(
              panelRef.current,
              { opacity: 0, y: 24 },
              {
                opacity: 1,
                y: 0,
                duration: MOTION_CONFIG.duration.lightboxIn,
                ease: MOTION_CONFIG.ease.reveal,
              },
            )
          }
        },
      )
    },
    { scope: dialogRef },
  )

  // Crossfade & scroll-top reset when switching works inside the lightbox
  useGSAP(
    () => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = 0
      }

      if (reduceMotionRef.current || !mediaWrapRef.current) return

      gsap.fromTo(
        mediaWrapRef.current,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: MOTION_CONFIG.duration.imageSwap,
          ease: MOTION_CONFIG.ease.soft,
        },
      )
    },
    { dependencies: [safeIndex, state.categoryId], scope: dialogRef },
  )

  const handleClose = contextSafe(() => {
    if (isClosingRef.current) return
    isClosingRef.current = true

    if (
      reduceMotionRef.current ||
      !backdropRef.current ||
      !panelRef.current
    ) {
      close()
      return
    }

    const tl = gsap.timeline({
      onComplete: close,
    })

    tl.to(
      panelRef.current,
      {
        opacity: 0,
        y: 16,
        duration: MOTION_CONFIG.duration.lightboxOut,
        ease: MOTION_CONFIG.ease.inOut,
      },
      0,
    ).to(
      backdropRef.current,
      {
        opacity: 0,
        duration: MOTION_CONFIG.duration.lightboxOut,
        ease: MOTION_CONFIG.ease.inOut,
      },
      0,
    )
  })

  const goPrev = () => {
    if (count <= 1) return
    setIndex((safeIndex - 1 + count) % count)
  }

  const goNext = () => {
    if (count <= 1) return
    setIndex((safeIndex + 1) % count)
  }

  // Stop Lenis on mount, manage focus restoration, and restore Lenis on unmount
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null
    stop()
    closeBtnRef.current?.focus()

    return () => {
      start()
      previousFocus?.focus?.()
    }
  }, [stop, start])

  // Keyboard navigation (ESC / ArrowLeft / ArrowRight)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        handleClose()
      } else if (e.key === 'ArrowLeft' && count > 1) {
        e.preventDefault()
        setIndex((safeIndex - 1 + count) % count)
      } else if (e.key === 'ArrowRight' && count > 1) {
        e.preventDefault()
        setIndex((safeIndex + 1) % count)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [count, safeIndex, setIndex, handleClose])

  // Preload adjacent works in the active category
  useEffect(() => {
    if (count <= 1) return
    const prevWork = items[(safeIndex - 1 + count) % count]
    const nextWork = items[(safeIndex + 1) % count]
    if (prevWork) {
      const img = new Image()
      img.src = prevWork.src
    }
    if (nextWork) {
      const img = new Image()
      img.src = nextWork.src
    }
  }, [count, items, safeIndex])

  if (!work) return null

  const longScrollMaxWidth = Math.min(work.width, 1040)

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={work.title}
      className="fixed inset-0 z-[100]"
    >
      {/* Backdrop */}
      <div
        ref={backdropRef}
        onClick={handleClose}
        className="absolute inset-0 bg-canvas/95 backdrop-blur-md"
        aria-hidden="true"
      />

      {/* Modal Content Layer */}
      <div ref={panelRef} className="relative h-full w-full">
        {/* Top Bar */}
        <div className="relative z-20 flex h-16 items-center justify-between border-b border-line bg-canvas/80 px-[4vw] backdrop-blur-xs">
          <div className="flex min-w-0 items-baseline gap-3">
            <span className="shrink-0 font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
              {category.code} {category.titleEn}
            </span>
            <span className="hidden truncate text-sm font-medium text-fg sm:inline">
              {work.title}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <span className="font-mono text-xs tracking-[0.16em] text-muted">
              {String(safeIndex + 1).padStart(2, '0')} /{' '}
              {String(count).padStart(2, '0')}
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              data-cursor="link"
              onClick={handleClose}
              className="border border-line px-3 py-1.5 font-mono text-[11px] tracking-[0.16em] text-fg uppercase transition-colors hover:border-accent hover:bg-accent hover:text-white"
            >
              ESC ✕
            </button>
          </div>
        </div>

        {/* Native Scroll Area (Lenis-prevented for long detail pages) */}
        <div
          ref={scrollRef}
          data-lenis-prevent
          className="absolute inset-x-0 top-16 bottom-0 overflow-y-auto overscroll-contain px-[4vw] py-8 md:px-[6vw]"
        >
          <div ref={mediaWrapRef} className="mx-auto">
            {work.isLongScroll && (
              <div
                className="mx-auto mb-3 flex flex-wrap items-center justify-between gap-2 border border-line bg-surface px-3.5 py-2 font-mono text-[11px] tracking-[0.14em]"
                style={{ width: `min(100%, ${longScrollMaxWidth}px)` }}
              >
                <span className="text-accent uppercase">
                  ↕ LONG CASE STUDY · 向下滚动浏览完整高清长图
                </span>
                <span className="text-muted">
                  {work.width} × {work.height} PX
                </span>
              </div>
            )}

            <div
              className="relative mx-auto overflow-hidden bg-surface"
              style={
                work.isLongScroll
                  ? {
                      width: `min(100%, ${longScrollMaxWidth}px)`,
                      aspectRatio: work.aspectRatio,
                    }
                  : {
                      width: `min(100%, calc((100svh - 10rem) * ${work.aspectRatio}))`,
                      aspectRatio: work.aspectRatio,
                    }
              }
            >
              <img
                src={work.src}
                alt={work.alt}
                width={work.width}
                height={work.height}
                decoding="async"
                className="h-full w-full object-contain"
              />
            </div>

            {/* Work Metadata & Craft Description */}
            <div className="mx-auto mt-8 max-w-3xl border-t border-line pt-6 pb-12">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="text-lg font-medium text-fg md:text-xl">
                  {work.title}
                </h2>
                <span className="font-mono text-xs text-muted">
                  {work.client} · {work.year}
                </span>
              </div>

              <p className="mt-1 font-mono text-xs text-muted">
                {work.subtitle}
              </p>

              <p className="mt-4 border-l-2 border-accent pl-3 font-mono text-xs text-fg/85">
                {work.spec}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-fg/80 md:text-base">
                {work.description}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line/70 pt-4">
                <div className="flex flex-wrap gap-2">
                  {work.tags.map((tag) => (
                    <span
                      key={tag}
                      className="border border-line px-2.5 py-1 text-xs text-fg/85"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  {work.palette.map((hex) => (
                    <span
                      key={hex}
                      className="inline-flex items-center gap-1.5 font-mono text-[10px] text-muted uppercase"
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-line"
                        style={{ backgroundColor: hex }}
                        aria-hidden="true"
                      />
                      {hex}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Category Prev / Next Controls */}
        {count > 1 && (
          <>
            <button
              type="button"
              data-cursor="link"
              aria-label="上一张"
              onClick={goPrev}
              className="fixed top-1/2 left-3 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-line bg-canvas/80 font-mono text-sm text-fg backdrop-blur-xs transition-colors hover:border-accent hover:bg-accent hover:text-white md:left-6"
            >
              ←
            </button>
            <button
              type="button"
              data-cursor="link"
              aria-label="下一张"
              onClick={goNext}
              className="fixed top-1/2 right-3 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-line bg-canvas/80 font-mono text-sm text-fg backdrop-blur-xs transition-colors hover:border-accent hover:bg-accent hover:text-white md:right-6"
            >
              →
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export function LightboxModal() {
  const { state } = useLightbox()
  if (!state) return null
  return createPortal(<LightboxDialog state={state} />, document.body)
}
