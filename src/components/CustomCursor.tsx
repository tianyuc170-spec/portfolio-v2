import { useEffect, useRef } from 'react'
import { MOTION_CONFIG } from '../config/motion.ts'
import { useLightbox } from '../context/LightboxContext.tsx'
import { gsap } from '../lib/gsap.ts'
import { useEnhancedPointerEnv } from '../lib/useMediaQuery.ts'

export function CustomCursor() {
  const enabled = useEnhancedPointerEnv()
  const { state } = useLightbox()

  const wrapRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const refreshFromPointRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    if (!enabled) return

    const wrap = wrapRef.current
    const ring = ringRef.current
    const label = labelRef.current
    const dot = dotRef.current
    if (!wrap || !ring || !label || !dot) return

    const cfg = MOTION_CONFIG.cursor
    document.documentElement.classList.add('has-custom-cursor')

    let activeEl: HTMLElement | null = null
    let activeType: string | null = null
    let activeLabel = ''
    let hasMoved = false
    let lastX = 0
    let lastY = 0

    let dotX!: (value: number) => void
    let dotY!: (value: number) => void
    let ringX!: gsap.QuickToFunc
    let ringY!: gsap.QuickToFunc
    let ringScale!: gsap.QuickToFunc
    let wrapAlpha!: gsap.QuickToFunc

    const ctx = gsap.context(() => {
      gsap.set([ring, dot], { xPercent: -50, yPercent: -50 })

      dotX = gsap.quickSetter(dot, 'x', 'px') as (value: number) => void
      dotY = gsap.quickSetter(dot, 'y', 'px') as (value: number) => void
      ringX = gsap.quickTo(ring, 'x', {
        duration: cfg.ringDuration,
        ease: cfg.ease,
      })
      ringY = gsap.quickTo(ring, 'y', {
        duration: cfg.ringDuration,
        ease: cfg.ease,
      })
      ringScale = gsap.quickTo(ring, 'scale', { duration: 0.15, ease: cfg.ease })
      wrapAlpha = gsap.quickTo(wrap, 'opacity', {
        duration: cfg.showDuration,
        ease: cfg.ease,
      })
    }, wrapRef)

    const updateRingTarget = (x: number, y: number) => {
      if (activeType === 'link' && activeEl && activeEl.isConnected) {
        const rect = activeEl.getBoundingClientRect()
        const cx = rect.left + rect.width / 2
        const cy = rect.top + rect.height / 2
        ringX(x + (cx - x) * cfg.magneticStrength)
        ringY(y + (cy - y) * cfg.magneticStrength)
      } else {
        ringX(x)
        ringY(y)
      }
    }

    const applyState = (el: HTMLElement | null) => {
      const type = el?.dataset.cursor ?? null
      const nextLabel = el?.dataset.cursorLabel ?? cfg.labels.view

      if (
        el === activeEl &&
        type === activeType &&
        (type !== 'view' || nextLabel === activeLabel)
      ) {
        return
      }

      activeEl = el
      activeType = type
      activeLabel = nextLabel

      if (type === 'view') {
        label.textContent = nextLabel
        gsap.to(ring, {
          width: cfg.capsuleWidth,
          height: cfg.capsuleHeight,
          borderRadius: 999,
          backgroundColor: '#0B0C10',
          borderColor: '#0B0C10',
          duration: cfg.morphDuration,
          ease: cfg.ease,
          overwrite: 'auto',
        })
        gsap.to(label, {
          opacity: 1,
          duration: cfg.morphDuration * 0.7,
          ease: cfg.ease,
          overwrite: 'auto',
        })
        gsap.to(dot, {
          opacity: 0,
          scale: 0,
          duration: cfg.morphDuration * 0.6,
          ease: cfg.ease,
          overwrite: 'auto',
        })
      } else if (type === 'link') {
        gsap.to(ring, {
          width: cfg.ringSize * cfg.hoverScale,
          height: cfg.ringSize * cfg.hoverScale,
          borderRadius: 999,
          backgroundColor: 'rgba(6, 182, 212, 0.14)',
          borderColor: '#06B6D4',
          duration: cfg.morphDuration,
          ease: cfg.ease,
          overwrite: 'auto',
        })
        gsap.to(label, {
          opacity: 0,
          duration: cfg.morphDuration * 0.4,
          ease: cfg.ease,
          overwrite: 'auto',
        })
        gsap.to(dot, {
          opacity: 1,
          scale: 0.5,
          duration: cfg.morphDuration * 0.7,
          ease: cfg.ease,
          overwrite: 'auto',
        })
      } else {
        gsap.to(ring, {
          width: cfg.ringSize,
          height: cfg.ringSize,
          borderRadius: 999,
          backgroundColor: 'rgba(6, 182, 212, 0)',
          borderColor: 'rgba(11, 12, 16, 0.45)',
          duration: cfg.morphDuration,
          ease: cfg.ease,
          overwrite: 'auto',
        })
        gsap.to(label, {
          opacity: 0,
          duration: cfg.morphDuration * 0.4,
          ease: cfg.ease,
          overwrite: 'auto',
        })
        gsap.to(dot, {
          opacity: 1,
          scale: 1,
          duration: cfg.morphDuration * 0.7,
          ease: cfg.ease,
          overwrite: 'auto',
        })
      }

      if (hasMoved) {
        updateRingTarget(lastX, lastY)
      }
    }

    const syncFromPoint = () => {
      if (!hasMoved) return
      const hit = document.elementFromPoint(lastX, lastY)
      const el = hit?.closest<HTMLElement>('[data-cursor]') ?? null
      applyState(el)
      updateRingTarget(lastX, lastY)
    }

    refreshFromPointRef.current = syncFromPoint

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return
      lastX = e.clientX
      lastY = e.clientY

      if (!hasMoved) {
        hasMoved = true
        gsap.set([dot, ring], { x: lastX, y: lastY })
        wrapAlpha(1)
        syncFromPoint()
      }

      dotX(lastX)
      dotY(lastY)
      updateRingTarget(lastX, lastY)
    }

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return
      const el =
        (e.target as Element | null)?.closest<HTMLElement>('[data-cursor]') ??
        null
      applyState(el)
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return
      ringScale(cfg.pressScale)
    }

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return
      ringScale(1)
    }

    const onPointerLeave = () => {
      wrapAlpha(0)
      ringScale(1)
    }

    const onPointerEnter = () => {
      if (hasMoved) {
        wrapAlpha(1)
      }
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerover', onPointerOver, { passive: true })
    window.addEventListener('scroll', syncFromPoint, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    document.documentElement.addEventListener('pointerenter', onPointerEnter)
    window.addEventListener('blur', onPointerLeave)

    return () => {
      refreshFromPointRef.current = null
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerover', onPointerOver)
      window.removeEventListener('scroll', syncFromPoint)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      document.documentElement.removeEventListener(
        'pointerleave',
        onPointerLeave,
      )
      document.documentElement.removeEventListener(
        'pointerenter',
        onPointerEnter,
      )
      window.removeEventListener('blur', onPointerLeave)
      document.documentElement.classList.remove('has-custom-cursor')
      ctx.revert()
    }
  }, [enabled])

  useEffect(() => {
    if (!enabled) return
    const rafId = requestAnimationFrame(() => {
      refreshFromPointRef.current?.()
    })
    return () => cancelAnimationFrame(rafId)
  }, [state, enabled])

  if (!enabled) return null

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[110] opacity-0"
    >
      <div
        ref={ringRef}
        className="will-change-transform absolute top-0 left-0 flex items-center justify-center rounded-full border border-fg/50"
        style={{
          width: MOTION_CONFIG.cursor.ringSize,
          height: MOTION_CONFIG.cursor.ringSize,
        }}
      >
        <span
          ref={labelRef}
          className="font-mono text-[10px] tracking-[0.18em] text-white uppercase opacity-0"
        />
      </div>
      <div
        ref={dotRef}
        className="will-change-transform absolute top-0 left-0 rounded-full bg-accent"
        style={{
          width: MOTION_CONFIG.cursor.dotSize,
          height: MOTION_CONFIG.cursor.dotSize,
        }}
      />
    </div>
  )
}
