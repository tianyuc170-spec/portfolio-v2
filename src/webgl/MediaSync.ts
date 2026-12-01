import * as THREE from 'three'
import { MOTION_CONFIG } from '../config/motion.ts'
import { mediaPlaneFragment, mediaPlaneVertex } from './shaders.ts'
import type { TextureCache } from './TextureCache.ts'

interface SyncedItem {
  img: HTMLImageElement
  frameEl: HTMLElement
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  material: THREE.ShaderMaterial
  textureReady: boolean
  domHidden: boolean
  hoverValue: number
  isHovered: boolean
  lastVis: boolean
  lastX: number
  lastY: number
  lastW: number
  lastH: number
  lastOpacity: number
  lastZoom: number
  lastPanX: number
  lastPanY: number
  lastCropX: number
  lastCropY: number
  lastCropW: number
  lastCropH: number
}

function parseInsetClipPath(
  clip: string,
): { top: number; right: number; bottom: number; left: number } | null {
  if (!clip || !clip.startsWith('inset(')) return null
  const inner = clip.slice(6, clip.indexOf(')'))
  const parts = inner
    .trim()
    .split(/\s+/)
    .map((p) => {
      const n = parseFloat(p)
      return Number.isFinite(n) ? THREE.MathUtils.clamp(n / 100, 0, 0.49) : 0
    })
  if (parts.length === 0) return null
  if (parts.length === 1) {
    const v = parts[0]
    return { top: v, right: v, bottom: v, left: v }
  }
  if (parts.length === 2) {
    return { top: parts[0], right: parts[1], bottom: parts[0], left: parts[1] }
  }
  if (parts.length === 3) {
    return { top: parts[0], right: parts[1], bottom: parts[2], left: parts[1] }
  }
  return { top: parts[0], right: parts[1], bottom: parts[2], left: parts[3] }
}

export class MediaSync {
  private readonly scene: THREE.Scene
  private readonly textures: TextureCache
  private readonly geometry: THREE.PlaneGeometry
  private readonly items = new Map<HTMLImageElement, SyncedItem>()
  private observer: MutationObserver | null = null

  constructor(scene: THREE.Scene, textures: TextureCache) {
    this.scene = scene
    this.textures = textures
    this.geometry = new THREE.PlaneGeometry(1, 1, 24, 24)
    this.scan()

    const mainEl = document.querySelector('main')
    if (mainEl) {
      this.observer = new MutationObserver(() => {
        this.scan()
      })
      this.observer.observe(mainEl, { childList: true, subtree: true })
    }
  }

  scan(): void {
    const imgs = document.querySelectorAll<HTMLImageElement>(
      'img[data-webgl-media]',
    )

    imgs.forEach((img) => {
      if (this.items.has(img)) return
      const frameEl = img.parentElement
      if (!frameEl) return

      const w = Number(img.getAttribute('width')) || img.naturalWidth || 16
      const h = Number(img.getAttribute('height')) || img.naturalHeight || 9
      const imageAspect = w / Math.max(1, h)

      const material = new THREE.ShaderMaterial({
        transparent: true,
        depthTest: true,
        depthWrite: false,
        uniforms: {
          uMap: { value: null },
          uPlaneAspect: { value: imageAspect },
          uImageAspect: { value: imageAspect },
          uZoom: { value: 1 },
          uPan: { value: new THREE.Vector2(0, 0) },
          uCropOffset: { value: new THREE.Vector2(0, 0) },
          uCropScale: { value: new THREE.Vector2(1, 1) },
          uOpacity: { value: 1 },
          uScrollVel: { value: 0 },
          uBendStrength: { value: MOTION_CONFIG.webgl.bendStrength },
          uHover: { value: 0 },
        },
        vertexShader: mediaPlaneVertex,
        fragmentShader: mediaPlaneFragment,
      })

      const mesh = new THREE.Mesh(this.geometry, material)
      mesh.visible = false
      mesh.renderOrder = 1
      mesh.frustumCulled = false
      this.scene.add(mesh)

      const item: SyncedItem = {
        img,
        frameEl,
        mesh,
        material,
        textureReady: false,
        domHidden: false,
        hoverValue: 0,
        isHovered: false,
        lastVis: false,
        lastX: 0,
        lastY: 0,
        lastW: 0,
        lastH: 0,
        lastOpacity: 1,
        lastZoom: 1,
        lastPanX: 0,
        lastPanY: 0,
        lastCropX: 0,
        lastCropY: 0,
        lastCropW: 1,
        lastCropH: 1,
      }

      this.items.set(img, item)

      const src = img.currentSrc || img.getAttribute('src') || ''
      if (src) {
        this.textures.load(src, (tex) => {
          if (!this.items.has(img)) return
          material.uniforms.uMap.value = tex
          const imgEl = tex.image as HTMLImageElement | undefined
          if (imgEl && imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
            material.uniforms.uImageAspect.value =
              imgEl.naturalWidth / imgEl.naturalHeight
          }
          item.textureReady = true
        })
      }
    })
  }

  onPointerMove(clientX: number, clientY: number, active: boolean): void {
    if (!active) {
      for (const item of this.items.values()) {
        item.isHovered = false
      }
      return
    }
    for (const item of this.items.values()) {
      const r = item.frameEl.getBoundingClientRect()
      item.isHovered =
        r.width > 0 &&
        r.height > 0 &&
        clientX >= r.left &&
        clientX <= r.right &&
        clientY >= r.top &&
        clientY <= r.bottom
    }
  }

  update(
    width: number,
    height: number,
    scrollVelNorm: number,
    dt60: number,
  ): boolean {
    const cfg = MOTION_CONFIG.webgl
    const hoverAlpha = 1 - Math.pow(0.84, dt60)
    let dirty = false

    for (const item of this.items.values()) {
      const { img, frameEl, mesh, material } = item

      if (!img.isConnected || !item.textureReady) {
        if (mesh.visible) {
          mesh.visible = false
          dirty = true
        }
        continue
      }

      const frameRect = frameEl.getBoundingClientRect()
      const offscreen =
        frameRect.width <= 1 ||
        frameRect.height <= 1 ||
        frameRect.bottom < -120 ||
        frameRect.top > height + 120 ||
        frameRect.right < -120 ||
        frameRect.left > width + 120

      if (offscreen) {
        if (mesh.visible) {
          mesh.visible = false
          dirty = true
        }
        continue
      }

      // Compute inner zoom & pan from img's GSAP transforms inside frameEl
      const imgRect = img.getBoundingClientRect()
      const zoom =
        imgRect.width > 1 && frameRect.width > 1
          ? THREE.MathUtils.clamp(imgRect.width / frameRect.width, 0.5, 3)
          : 1
      const panX =
        imgRect.width > 1
          ? (frameRect.left + frameRect.width * 0.5 - (imgRect.left + imgRect.width * 0.5)) /
            imgRect.width
          : 0
      const panY =
        imgRect.height > 1
          ? ((imgRect.top + imgRect.height * 0.5) - (frameRect.top + frameRect.height * 0.5)) /
            imgRect.height
          : 0

      // Respect SpotlightSection clip-path scrub on .spot-frame
      let cropLeft = 0
      let cropRight = 0
      let cropTop = 0
      let cropBottom = 0
      const spotFrame = frameEl.closest<HTMLElement>('.spot-frame')
      if (spotFrame && spotFrame.style.clipPath) {
        const inset = parseInsetClipPath(spotFrame.style.clipPath)
        if (inset) {
          cropLeft = inset.left
          cropRight = inset.right
          cropTop = inset.top
          cropBottom = inset.bottom
        }
      }

      const cropW = Math.max(0.01, 1 - cropLeft - cropRight)
      const cropH = Math.max(0.01, 1 - cropTop - cropBottom)

      const visLeft = frameRect.left + frameRect.width * cropLeft
      const visTop = frameRect.top + frameRect.height * cropTop
      const visW = frameRect.width * cropW
      const visH = frameRect.height * cropH

      // Respect PosterGridSection card reveal opacity
      let opacity = 1
      const posterCard = frameEl.closest<HTMLElement>('.poster-card')
      if (posterCard && posterCard.style.opacity !== '') {
        const parsed = parseFloat(posterCard.style.opacity)
        if (Number.isFinite(parsed)) {
          opacity = THREE.MathUtils.clamp(parsed, 0, 1)
        }
      }

      const targetHover = item.isHovered ? 1 : 0
      item.hoverValue += (targetHover - item.hoverValue) * hoverAlpha

      const worldX = visLeft + visW * 0.5 - width * 0.5
      const worldY = height * 0.5 - (visTop + visH * 0.5)

      mesh.position.set(worldX, worldY, 0)
      mesh.scale.set(visW, visH, 1)
      mesh.visible = opacity > 0.005

      const u = material.uniforms
      u.uPlaneAspect.value = frameRect.width / Math.max(1, frameRect.height)
      u.uZoom.value = zoom
      u.uPan.value.set(panX, panY)
      u.uCropOffset.value.set(cropLeft, cropBottom)
      u.uCropScale.value.set(cropW, cropH)
      u.uOpacity.value = opacity
      u.uScrollVel.value = scrollVelNorm
      u.uBendStrength.value = cfg.bendStrength
      u.uHover.value = item.hoverValue

      // Hide DOM <img> & surface bg only after WebGL mesh has synced for a frame
      if (!item.domHidden) {
        img.style.opacity = '0'
        frameEl.style.backgroundColor = 'transparent'
        item.domHidden = true
        dirty = true
      }

      if (
        !item.lastVis ||
        Math.abs(worldX - item.lastX) > 0.08 ||
        Math.abs(worldY - item.lastY) > 0.08 ||
        Math.abs(visW - item.lastW) > 0.08 ||
        Math.abs(visH - item.lastH) > 0.08 ||
        Math.abs(opacity - item.lastOpacity) > 0.002 ||
        Math.abs(zoom - item.lastZoom) > 0.001 ||
        Math.abs(panX - item.lastPanX) > 0.001 ||
        Math.abs(panY - item.lastPanY) > 0.001 ||
        Math.abs(cropLeft - item.lastCropX) > 0.001 ||
        Math.abs(cropBottom - item.lastCropY) > 0.001 ||
        Math.abs(cropW - item.lastCropW) > 0.001 ||
        Math.abs(cropH - item.lastCropH) > 0.001 ||
        Math.abs(scrollVelNorm) > 0.001 ||
        Math.abs(targetHover - item.hoverValue) > 0.005
      ) {
        dirty = true
      }

      item.lastVis = mesh.visible
      item.lastX = worldX
      item.lastY = worldY
      item.lastW = visW
      item.lastH = visH
      item.lastOpacity = opacity
      item.lastZoom = zoom
      item.lastPanX = panX
      item.lastPanY = panY
      item.lastCropX = cropLeft
      item.lastCropY = cropBottom
      item.lastCropW = cropW
      item.lastCropH = cropH
    }

    return dirty
  }

  dispose(): void {
    this.observer?.disconnect()
    this.observer = null

    for (const item of this.items.values()) {
      this.scene.remove(item.mesh)
      item.material.dispose()
      if (item.domHidden) {
        item.img.style.opacity = ''
        item.frameEl.style.backgroundColor = ''
      }
    }
    this.items.clear()
    this.geometry.dispose()
  }
}
