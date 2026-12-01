import { lazy, Suspense } from 'react'
import { useEnhancedPointerEnv } from '../lib/useMediaQuery.ts'

const WebGLCanvas = lazy(() => import('./WebGLCanvas.tsx'))

export function WebGLLayer() {
  const enabled = useEnhancedPointerEnv()

  if (!enabled) return null

  return (
    <Suspense fallback={null}>
      <WebGLCanvas />
    </Suspense>
  )
}
