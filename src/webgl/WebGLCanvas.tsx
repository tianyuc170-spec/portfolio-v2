import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { MOTION_CONFIG } from '../config/motion.ts'
import { useLightbox } from '../context/LightboxContext.tsx'
import { useSmoothScroll } from '../context/SmoothScrollContext.tsx'
import { BackgroundField } from './BackgroundField.ts'
import { heroBridge } from './heroBridge.ts'
import { HeroGallery3D } from './HeroGallery3D.ts'
import { MediaSync } from './MediaSync.ts'
import { TextureCache } from './TextureCache.ts'

export default function WebGLCanvas() {
  const { onAfterTick, lenisRef, velocityRef } = useSmoothScroll()
  const { state } = useLightbox()
  const lightboxOpenRef = useRef(false)

  useEffect(() => {
    lightboxOpenRef.current = state !== null
  }, [state])

  useEffect(() => {
    if (window.innerWidth < 768) return
    const root = document.getElementById('webgl-root')
    if (!root) return

    const cfg = MOTION_CONFIG.webgl
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    const dpr = Math.min(window.devicePixelRatio || 1, cfg.maxDpr)
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.NoToneMapping
    renderer.setPixelRatio(dpr)

    const canvas = renderer.domElement
    canvas.className = 'block h-full w-full'
    root.appendChild(canvas)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 1, cfg.cameraZ * 4)
    camera.position.z = cfg.cameraZ

    const textureCache = new TextureCache(renderer.capabilities.getMaxAnisotropy())
    const bg = new BackgroundField(scene)
    const mediaSync = new MediaSync(scene, textureCache)
    const heroGallery = new HeroGallery3D(scene, textureCache)

    heroBridge.setWebglActive(true)

    let viewW = 1
    let viewH = 1
    let resizePending = true
    let lost = false
    let settled = false
    let scrollVel = 0

    const applyResize = () => {
      resizePending = false
      const liveCfg = MOTION_CONFIG.webgl
      const liveDpr = Math.min(window.devicePixelRatio || 1, liveCfg.maxDpr)
      renderer.setPixelRatio(liveDpr)

      viewW = Math.max(1, root.clientWidth)
      viewH = Math.max(1, root.clientHeight)

      camera.fov =
        2 * Math.atan(viewH / 2 / liveCfg.cameraZ) * (180 / Math.PI)
      camera.aspect = viewW / viewH
      camera.position.z = liveCfg.cameraZ
      camera.updateProjectionMatrix()

      renderer.setSize(viewW, viewH, false)
      bg.resize(viewW, viewH, liveDpr)
      heroGallery.resize(viewW, viewH)
    }

    applyResize()

    const ro = new ResizeObserver(() => {
      resizePending = true
      settled = false
    })
    ro.observe(root)

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const active = !lightboxOpenRef.current
      bg.onPointerMove(e.clientX, e.clientY, active)
      mediaSync.onPointerMove(e.clientX, e.clientY, active)
      heroGallery.onPointerMove(e.clientX, e.clientY, viewW, viewH, active)
    }

    const onPointerLeave = () => {
      bg.onPointerLeave()
      mediaSync.onPointerMove(0, 0, false)
      heroGallery.onPointerLeave()
    }

    const onClick = (e: MouseEvent) => {
      if (lightboxOpenRef.current) return
      bg.onClick(e.clientX, e.clientY)
    }

    const onContextLost = (e: Event) => {
      e.preventDefault()
      lost = true
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('click', onClick, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('blur', onPointerLeave)
    canvas.addEventListener('webglcontextlost', onContextLost)

    const tick = (_time: number, deltaMs: number) => {
      if (lost || document.hidden) return

      const liveCfg = MOTION_CONFIG.webgl
      const lightboxOpen = lightboxOpenRef.current
      if (lightboxOpen && settled && !resizePending) {
        return
      }

      const dt60 = Math.min(Math.max(deltaMs, 1) / 16.667, 4)
      const dtSec = Math.min(Math.max(deltaMs, 1) / 1000, 0.08)
      const lerpAlpha = (base: number) => 1 - Math.pow(1 - base, dt60)

      const velAlpha = lerpAlpha(liveCfg.velocityLerp)

      let dirty = false
      if (resizePending) {
        applyResize()
        dirty = true
      }

      const rawScrollVel = lightboxOpen
        ? 0
        : THREE.MathUtils.clamp(
            velocityRef.current / liveCfg.maxVelocity,
            -1,
            1,
          )
      scrollVel += (rawScrollVel - scrollVel) * velAlpha

      const scrollY = lenisRef.current?.animatedScroll ?? window.scrollY
      if (bg.update(renderer, scrollY, scrollVel, dtSec, !lightboxOpen)) {
        dirty = true
      }
      if (mediaSync.update(viewW, viewH, scrollVel, dt60)) {
        dirty = true
      }
      if (heroGallery.update(camera, scrollY, dt60, !lightboxOpen)) {
        dirty = true
      }

      if (dirty) {
        renderer.render(scene, camera)
      }

      settled = lightboxOpen && !dirty
    }

    const offAfterTick = onAfterTick(tick)

    return () => {
      heroBridge.setWebglActive(false)
      offAfterTick()
      ro.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('click', onClick)
      document.documentElement.removeEventListener(
        'pointerleave',
        onPointerLeave,
      )
      window.removeEventListener('blur', onPointerLeave)
      canvas.removeEventListener('webglcontextlost', onContextLost)

      heroGallery.dispose()
      mediaSync.dispose()
      bg.dispose(scene)
      textureCache.dispose()

      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    }
  }, [onAfterTick, lenisRef, velocityRef])

  return null
}
