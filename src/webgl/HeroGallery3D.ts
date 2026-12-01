import * as THREE from 'three'
import { MOTION_CONFIG } from '../config/motion.ts'
import { HERO_ITEMS, heroBridge } from './heroBridge.ts'
import { heroCardFragment, heroCardVertex } from './shaders.ts'
import type { TextureCache } from './TextureCache.ts'

interface HeroCardMesh {
  index: number
  baseAngle: number
  aspect: number
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  material: THREE.ShaderMaterial
  hoverValue: number
  focusValue: number
  zPush: number
  scaleBoost: number
  textureLoaded: boolean
}

export class HeroGallery3D {
  private readonly scene: THREE.Scene
  private readonly textures: TextureCache
  private readonly group: THREE.Group
  private readonly geometry: THREE.PlaneGeometry
  private readonly cards: HeroCardMesh[] = []
  private readonly raycaster = new THREE.Raycaster()
  private readonly pointerNdc = new THREE.Vector2(99, 99)

  private angle = 0
  private orbitVel = 0
  private pointerActive = false
  private pointerNormX = 0
  private pointerNormY = 0
  private smoothTiltX = 0
  private smoothTiltY = 0
  private hoveredIndex: number | null = null
  private focusedIndex = 0
  private viewportW = 1280
  private viewportH = 800

  constructor(scene: THREE.Scene, textures: TextureCache) {
    this.scene = scene
    this.textures = textures
    this.group = new THREE.Group()
    this.group.renderOrder = 2
    this.scene.add(this.group)

    this.geometry = new THREE.PlaneGeometry(1, 1, 32, 20)

    const count = HERO_ITEMS.length
    const mistColor = new THREE.Color('#EBF5FA')
    const accentColor = new THREE.Color('#06B6D4')

    HERO_ITEMS.forEach((item, index) => {
      const clampedAspect = THREE.MathUtils.clamp(
        item.work.aspectRatio,
        0.72,
        1.68,
      )
      const material = new THREE.ShaderMaterial({
        transparent: true,
        depthTest: true,
        depthWrite: true,
        side: THREE.DoubleSide,
        uniforms: {
          uMap: { value: null },
          uPlaneAspect: { value: clampedAspect },
          uImageAspect: { value: item.work.aspectRatio },
          uBendStrength: { value: MOTION_CONFIG.webgl.bendStrength },
          uOrbitVel: { value: 0 },
          uHover: { value: 0 },
          uFocus: { value: index === 0 ? 1 : 0 },
          uDepthFog: { value: 0 },
          uOpacity: { value: 0 },
          uMistColor: { value: mistColor },
          uAccentColor: { value: accentColor },
        },
        vertexShader: heroCardVertex,
        fragmentShader: heroCardFragment,
      })

      const mesh = new THREE.Mesh(this.geometry, material)
      mesh.renderOrder = 2
      mesh.userData.heroIndex = index
      this.group.add(mesh)

      const card: HeroCardMesh = {
        index,
        baseAngle: (index / Math.max(1, count)) * Math.PI * 2,
        aspect: clampedAspect,
        mesh,
        material,
        hoverValue: 0,
        focusValue: index === 0 ? 1 : 0,
        zPush: 0,
        scaleBoost: 1,
        textureLoaded: false,
      }
      this.cards.push(card)

      this.textures.load(item.work.src, (tex) => {
        if (!this.cards[index]) return
        material.uniforms.uMap.value = tex
        const imgEl = tex.image as HTMLImageElement | undefined
        if (imgEl && imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
          material.uniforms.uImageAspect.value =
            imgEl.naturalWidth / imgEl.naturalHeight
        }
        card.textureLoaded = true
      })
    })
  }

  resize(width: number, height: number): void {
    this.viewportW = Math.max(1, width)
    this.viewportH = Math.max(1, height)
  }

  onPointerMove(
    clientX: number,
    clientY: number,
    width: number,
    height: number,
    active: boolean,
  ): void {
    this.pointerActive = active
    if (!active) {
      this.pointerNdc.set(99, 99)
      return
    }
    this.pointerNormX = (clientX / Math.max(1, width)) * 2 - 1
    this.pointerNormY = -((clientY / Math.max(1, height)) * 2 - 1)
    this.pointerNdc.set(this.pointerNormX, this.pointerNormY)
  }

  onPointerLeave(): void {
    this.pointerActive = false
    this.pointerNdc.set(99, 99)
    this.hoveredIndex = null
  }

  update(
    camera: THREE.PerspectiveCamera,
    scrollY: number,
    dt60: number,
    active: boolean,
  ): boolean {
    const cfg = MOTION_CONFIG.webgl
    const heroEl = document.getElementById('top')
    const heroHeight = Math.max(480, heroEl?.offsetHeight ?? this.viewportH * 0.84)
    const scrollProgress = THREE.MathUtils.clamp(scrollY / heroHeight, 0, 1.25)

    // Hide cleanly once user scrolls past Hero into Section 01
    if (scrollProgress >= 1.04) {
      const wasVisible = this.group.visible
      this.group.visible = false
      if (this.hoveredIndex !== null) {
        this.hoveredIndex = null
        heroBridge.setInteractionState(this.focusedIndex, null)
      }
      return wasVisible
    }

    this.group.visible = true
    const dtSec = (dt60 * 16.667) / 1000
    const fadeOut = 1 - THREE.MathUtils.smoothstep(scrollProgress, 0.25, 0.98)

    // Consume drag delta & HUD step offsets from heroBridge
    const dragDelta = heroBridge.dragDeltaRad
    heroBridge.dragDeltaRad = 0

    let stepDelta = 0
    if (Math.abs(heroBridge.targetOffsetRad) > 0.0005) {
      const stepAlpha = 1 - Math.pow(0.86, dt60)
      stepDelta = heroBridge.targetOffsetRad * stepAlpha
      heroBridge.targetOffsetRad -= stepDelta
    } else {
      heroBridge.targetOffsetRad = 0
    }

    // Slow cruise rotation pauses when dragging or hovering a card
    const cruiseTarget =
      active && !heroBridge.isDragging && this.hoveredIndex === null
        ? cfg.heroAutoSpeed * dtSec
        : 0

    const instantVel = (dragDelta + stepDelta) / Math.max(dtSec, 0.008)
    if (Math.abs(dragDelta) > 1e-5 || Math.abs(stepDelta) > 1e-5) {
      this.orbitVel = THREE.MathUtils.lerp(this.orbitVel, instantVel, 0.45)
    } else {
      this.orbitVel *= Math.pow(0.9, dt60)
    }

    this.angle += cruiseTarget + dragDelta + stepDelta + this.orbitVel * dtSec * 0.22

    // 3D camera parallax tilt applied strictly to heroGroup so DOM-synced planes remain pixel-locked
    const tiltAlpha = 1 - Math.pow(0.9, dt60)
    const targetTiltY = this.pointerActive ? this.pointerNormX * cfg.heroParallaxStrength : 0
    const targetTiltX = this.pointerActive ? -this.pointerNormY * cfg.heroParallaxStrength * 0.55 : 0
    this.smoothTiltX += (targetTiltX - this.smoothTiltX) * tiltAlpha
    this.smoothTiltY += (targetTiltY - this.smoothTiltY) * tiltAlpha

    // Position the 3D spatial gallery in upper-center / slightly right of hero composition
    const stageOffsetX = this.viewportW * 0.07
    const stageOffsetY = this.viewportH * 0.11 + scrollY * 0.58
    this.group.position.set(stageOffsetX, stageOffsetY, -40)
    this.group.rotation.set(
      0.065 + this.smoothTiltX,
      this.smoothTiltY,
      -0.025 + this.smoothTiltY * 0.08,
    )

    const radius = Math.min(cfg.heroRadius, this.viewportW * 0.46)
    const cardBaseH = THREE.MathUtils.clamp(this.viewportH * 0.31, 195, 320)

    let bestFrontZ = -Infinity
    let frontIndex = this.focusedIndex

    const cardAlpha = 1 - Math.pow(0.84, dt60)

    for (const card of this.cards) {
      const theta = card.baseAngle + this.angle
      const cosT = Math.cos(theta)
      const sinT = Math.sin(theta)

      const isHovered = this.hoveredIndex === card.index
      const targetHover = isHovered ? 1 : 0
      card.hoverValue += (targetHover - card.hoverValue) * cardAlpha

      const targetZPush = isHovered ? cfg.heroHoverZ : 0
      card.zPush += (targetZPush - card.zPush) * cardAlpha

      const targetScale = isHovered ? cfg.heroHoverScale : 1
      card.scaleBoost += (targetScale - card.scaleBoost) * cardAlpha

      const cardH = cardBaseH * card.scaleBoost
      const cardW = cardH * card.aspect

      // Sweep along curved cylinder with gentle vertical wave stagger
      const x = sinT * radius
      const y =
        Math.sin(theta * 2.0 + 0.4) * (cardBaseH * 0.19) +
        (1 - cosT) * (cardBaseH * 0.06)
      const z = cosT * radius - radius * 0.62 + card.zPush

      card.mesh.position.set(x, y, z)
      card.mesh.rotation.set(
        -sinT * 0.04,
        Math.atan2(sinT, cosT) * 0.72,
        -sinT * 0.03,
      )
      card.mesh.scale.set(cardW, cardH, 1)

      // Depth mist & alpha attenuation for cards receding into back of arc
      const depthNorm = THREE.MathUtils.clamp((cosT + 1) * 0.5, 0, 1)
      const depthFog = (1 - depthNorm) * 0.58 * (1 - card.hoverValue * 0.9)
      const cardOpacity =
        (card.textureLoaded ? 1 : 0) *
        fadeOut *
        (0.32 + 0.68 * Math.pow(depthNorm, 0.8))

      const u = card.material.uniforms
      u.uBendStrength.value = cfg.bendStrength
      u.uOrbitVel.value = THREE.MathUtils.clamp(this.orbitVel, -2, 2)
      u.uHover.value = card.hoverValue
      u.uDepthFog.value = depthFog
      u.uOpacity.value = cardOpacity
      u.uPlaneAspect.value = card.aspect

      if (z > bestFrontZ) {
        bestFrontZ = z
        frontIndex = card.index
      }
    }

    this.group.updateMatrixWorld(true)

    // Raycast against 3D cards when pointer is active in Hero viewport
    let nextHovered: number | null = null
    if (active && this.pointerActive && scrollProgress < 0.78 && fadeOut > 0.15) {
      this.raycaster.setFromCamera(this.pointerNdc, camera)
      const hits = this.raycaster.intersectObjects(
        this.cards.map((c) => c.mesh),
        false,
      )
      if (hits.length > 0) {
        const idx = hits[0]?.object.userData.heroIndex
        if (typeof idx === 'number') {
          nextHovered = idx
        }
      }
    }

    this.hoveredIndex = nextHovered
    this.focusedIndex = nextHovered ?? frontIndex

    for (const card of this.cards) {
      const targetFocus = card.index === this.focusedIndex ? 1 : 0
      card.focusValue += (targetFocus - card.focusValue) * cardAlpha
      card.material.uniforms.uFocus.value = card.focusValue
    }

    heroBridge.setInteractionState(this.focusedIndex, this.hoveredIndex)
    return true
  }

  dispose(): void {
    this.scene.remove(this.group)
    for (const card of this.cards) {
      this.group.remove(card.mesh)
      card.material.dispose()
    }
    this.cards.length = 0
    this.geometry.dispose()
  }
}
