import { useCallback, useSyncExternalStore } from 'react'
import { MOTION_CONFIG } from '../config/motion.ts'

export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window === 'undefined' || !window.matchMedia) {
        return () => {}
      }
      const mql = window.matchMedia(query)
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    },
    [query],
  )

  const getSnapshot = () => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false
    }
    return window.matchMedia(query).matches
  }

  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}

export function useEnhancedPointerEnv(): boolean {
  const isDesktop = useMediaQuery(MOTION_CONFIG.media.desktop)
  const isAnyFinePointer = useMediaQuery(MOTION_CONFIG.media.anyFinePointer)
  const reduceMotion = useMediaQuery(MOTION_CONFIG.media.reduceMotion)

  return isDesktop && isAnyFinePointer && !reduceMotion
}
