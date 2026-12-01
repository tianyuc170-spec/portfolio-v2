import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from 'react'
import Lenis from 'lenis'
import { MOTION_CONFIG } from '../config/motion.ts'
import { gsap, ScrollTrigger } from '../lib/gsap.ts'

export type AfterTickCallback = (time: number, deltaMs: number) => void

export interface ScrollToOptions {
  offset?: number
  immediate?: boolean
  duration?: number
}

interface SmoothScrollContextValue {
  lenisRef: RefObject<Lenis | null>
  velocityRef: RefObject<number>
  scrollTo: (
    target: number | string | HTMLElement,
    opts?: ScrollToOptions,
  ) => void
  stop: () => void
  start: () => void
  onAfterTick: (cb: AfterTickCallback) => () => void
}

const SmoothScrollContext = createContext<SmoothScrollContextValue | null>(null)

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null)
  const velocityRef = useRef<number>(0)
  const afterTickRef = useRef(new Set<AfterTickCallback>())

  // Unified GSAP ticker heartbeat driving Lenis + ScrollTrigger
  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: false,
      ...MOTION_CONFIG.lenis,
    })
    lenisRef.current = lenis

    const offScroll = lenis.on('scroll', ScrollTrigger.update)

    const tick = (time: number, deltaTime: number) => {
      lenis.raf(time * 1000)
      velocityRef.current = lenis.velocity
      afterTickRef.current.forEach((cb) => cb(time, deltaTime))
    }

    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      offScroll()
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisRef.current = null
      velocityRef.current = 0
    }
  }, [])

  // Debounced ScrollTrigger.refresh() once fonts & initial images settle
  useEffect(() => {
    let timer: number | undefined
    let windowLoaded = document.readyState === 'complete'
    let fontsReady = false
    let refreshedAfterReady = false
    let imgListenerRemoved = false
    let cancelled = false

    const removeImgListener = () => {
      if (!imgListenerRemoved) {
        document.removeEventListener('load', onImgLoad, true)
        imgListenerRemoved = true
      }
    }

    const scheduleRefresh = () => {
      if (cancelled) return
      if (timer !== undefined) {
        window.clearTimeout(timer)
      }
      timer = window.setTimeout(() => {
        if (cancelled) return
        ScrollTrigger.refresh()
        if (windowLoaded && fontsReady && !refreshedAfterReady) {
          refreshedAfterReady = true
          removeImgListener()
        }
      }, MOTION_CONFIG.refresh.debounceMs)
    }

    const onImgLoad = (e: Event) => {
      if (e.target instanceof HTMLImageElement) {
        scheduleRefresh()
      }
    }

    const onWindowLoad = () => {
      windowLoaded = true
      scheduleRefresh()
    }

    document.addEventListener('load', onImgLoad, true)

    if (windowLoaded) {
      scheduleRefresh()
    } else {
      window.addEventListener('load', onWindowLoad, { once: true })
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (cancelled) return
        fontsReady = true
        scheduleRefresh()
      })
    } else {
      fontsReady = true
    }

    return () => {
      cancelled = true
      if (timer !== undefined) {
        window.clearTimeout(timer)
      }
      removeImgListener()
      window.removeEventListener('load', onWindowLoad)
    }
  }, [])

  const value = useMemo<SmoothScrollContextValue>(
    () => ({
      lenisRef,
      velocityRef,
      scrollTo: (target, opts) => {
        const lenis = lenisRef.current
        if (lenis) {
          lenis.scrollTo(target, {
            duration: MOTION_CONFIG.scrollTo.duration,
            easing: MOTION_CONFIG.scrollTo.easing,
            ...opts,
          })
          return
        }

        if (typeof target === 'number') {
          window.scrollTo({ top: target, behavior: opts?.immediate ? 'auto' : 'smooth' })
        } else if (typeof target === 'string') {
          document.querySelector(target)?.scrollIntoView({
            behavior: opts?.immediate ? 'auto' : 'smooth',
          })
        } else {
          target.scrollIntoView({ behavior: opts?.immediate ? 'auto' : 'smooth' })
        }
      },
      stop: () => {
        lenisRef.current?.stop()
      },
      start: () => {
        lenisRef.current?.start()
      },
      onAfterTick: (cb) => {
        const set = afterTickRef.current
        set.add(cb)
        return () => {
          set.delete(cb)
        }
      },
    }),
    [],
  )

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  )
}

export function useSmoothScroll(): SmoothScrollContextValue {
  const ctx = useContext(SmoothScrollContext)
  if (!ctx) {
    throw new Error('useSmoothScroll must be used within SmoothScrollProvider')
  }
  return ctx
}
