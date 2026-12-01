import * as THREE from 'three'
import { MOTION_CONFIG } from '../config/motion.ts'
import {
  bgFluidFragment,
  bgFluidVertex,
  bgFragment,
  bgParticleFragment,
  bgParticleVertex,
  bgVertex,
  silkTerrainFragment,
  silkTerrainVertex,
} from './shaders.ts'

const ZERO8_NORM = 128 / 255

export class BackgroundField {
  private readonly scene: THREE.Scene

  // 1. Ping-Pong 256x256 FBO Fluid Field
  private rtA: THREE.WebGLRenderTarget
  private rtB: THREE.WebGLRenderTarget
  private readTarget: THREE.WebGLRenderTarget
  private writeTarget: THREE.WebGLRenderTarget
  private readonly fboScene: THREE.Scene
  private readonly fboCamera: THREE.OrthographicCamera
  private readonly fboGeo: THREE.PlaneGeometry
  private readonly fboMat: THREE.ShaderMaterial
  private readonly fboMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  private fboInitialized = false

  // 2. Fullscreen Fluid-Advected Silk Aurora + Elastic Matrix
  private readonly bgGeo: THREE.PlaneGeometry
  private readonly bgMat: THREE.ShaderMaterial
  private readonly bgMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>

  // 3. 3D Perspective Undulating Topographic Silk Terrain
  private readonly terrainGeo: THREE.PlaneGeometry
  private readonly terrainMat: THREE.ShaderMaterial
  private readonly terrainMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>

  // 4. 3D GPU Fluid-Vortex Bokeh Particles
  private readonly particleGeo: THREE.BufferGeometry
  private readonly particleMat: THREE.ShaderMaterial
  private readonly particles: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>

  private width = 1280
  private height = 800
  private targetMouseX = 0.5
  private targetMouseY = 0.5
  private mouseX = 0.5
  private mouseY = 0.5
  private prevMouseX = 0.5
  private prevMouseY = 0.5
  private mouseVelX = 0
  private mouseVelY = 0
  private hasPointer = false
  private mouseStrength = 0
  private mouseStrengthTarget = 0
  private curScroll = 0
  private elapsedSec = 0
  private rippleX = 0.5
  private rippleY = 0.5
  private rippleTime = -10

  constructor(scene: THREE.Scene) {
    this.scene = scene
    const bgCfg = MOTION_CONFIG.webgl.background
    const fboSize = bgCfg.fboSize

    const rtOpts: THREE.RenderTargetOptions = {
      type: THREE.UnsignedByteType,
      format: THREE.RGBAFormat,
      colorSpace: THREE.NoColorSpace,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
      stencilBuffer: false,
      generateMipmaps: false,
    }
    this.rtA = new THREE.WebGLRenderTarget(fboSize, fboSize, rtOpts)
    this.rtB = new THREE.WebGLRenderTarget(fboSize, fboSize, rtOpts)
    this.readTarget = this.rtA
    this.writeTarget = this.rtB

    this.fboScene = new THREE.Scene()
    this.fboCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    this.fboGeo = new THREE.PlaneGeometry(2, 2)
    this.fboMat = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      blending: THREE.NoBlending,
      uniforms: {
        uPrevTex: { value: this.readTarget.texture },
        uTexel: { value: new THREE.Vector2(1 / fboSize, 1 / fboSize) },
        uAspect: { value: 1 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uPrevMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uMouseVel: { value: new THREE.Vector2(0, 0) },
        uBrushActive: { value: 0 },
        uScrollVel: { value: 0 },
        uRipple: { value: new THREE.Vector3(0.5, 0.5, -10) },
        uTime: { value: 0 },
        uRadius: { value: bgCfg.fluidRadius },
        uDecay: { value: bgCfg.fluidDecay },
        uStrength: { value: bgCfg.fluidStrength },
        uDt: { value: 1 },
      },
      vertexShader: bgFluidVertex,
      fragmentShader: bgFluidFragment,
    })
    this.fboMesh = new THREE.Mesh(this.fboGeo, this.fboMat)
    this.fboMesh.frustumCulled = false
    this.fboScene.add(this.fboMesh)

    // Layer A: Fluid-Advected Silk Aurora + Elastic Matrix
    this.bgGeo = new THREE.PlaneGeometry(2, 2)
    this.bgMat = new THREE.ShaderMaterial({
      transparent: false,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        u_res: { value: new THREE.Vector2(1280, 800) },
        u_time: { value: 0 },
        u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
        u_mouseStrength: { value: 0 },
        u_scroll: { value: 0 },
        u_scrollY: { value: 0 },
        u_ripple: { value: new THREE.Vector3(0.5, 0.5, -10) },
        uFluidTex: { value: this.readTarget.texture },
        uFluidTexel: { value: new THREE.Vector2(1 / fboSize, 1 / fboSize) },
        uGridSize: { value: bgCfg.gridSize },
        uGridRadius: { value: bgCfg.gridRadius },
      },
      vertexShader: bgVertex,
      fragmentShader: bgFragment,
    })
    this.bgMesh = new THREE.Mesh(this.bgGeo, this.bgMat)
    this.bgMesh.renderOrder = -20
    this.bgMesh.frustumCulled = false
    this.scene.add(this.bgMesh)

    // Layer B: 3D Perspective Topographic Silk Ribbon Mesh
    this.terrainGeo = new THREE.PlaneGeometry(1, 1, 112, 64)
    this.terrainMat = new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uWaveStrength: { value: bgCfg.waveStrength },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uMouseStrength: { value: 0 },
        uFluidTex: { value: this.readTarget.texture },
        uCyan: { value: new THREE.Color('#06B6D4') },
        uIce: { value: new THREE.Color('#FFFFFF') },
      },
      vertexShader: silkTerrainVertex,
      fragmentShader: silkTerrainFragment,
    })
    this.terrainMesh = new THREE.Mesh(this.terrainGeo, this.terrainMat)
    this.terrainMesh.position.set(0, -40, -170)
    this.terrainMesh.rotation.set(-0.62, 0, 0)
    this.terrainMesh.renderOrder = -15
    this.terrainMesh.frustumCulled = false
    this.scene.add(this.terrainMesh)

    // Layer C: 3D GPU Fluid-Vortex Bokeh Particles
    const count = bgCfg.particleCount
    const positions = new Float32Array(count * 3)
    const seeds = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      // Deterministic golden-ratio quasi-random distribution across 3D volume
      const u = ((i * 0.61803398875) % 1) - 0.5
      const v = ((i * 0.38196601125 + 0.17) % 1) - 0.5
      const w = (i * 0.7548776662) % 1
      positions[i * 3] = u * 1900
      positions[i * 3 + 1] = v * 1300
      positions[i * 3 + 2] = -280 + w * 340
      seeds[i * 3] = (i * 0.41421356) % 1
      seeds[i * 3 + 1] = (i * 0.7320508) % 1
      seeds[i * 3 + 2] = (i * 0.27182818) % 1
    }
    this.particleGeo = new THREE.BufferGeometry()
    this.particleGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3),
    )
    this.particleGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3))

    this.particleMat = new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uRes: { value: new THREE.Vector2(1280, 800) },
        uTime: { value: 0 },
        uScrollY: { value: 0 },
        uCameraZ: { value: MOTION_CONFIG.webgl.cameraZ },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uMouseStrength: { value: 0 },
        uFluidTex: { value: this.readTarget.texture },
      },
      vertexShader: bgParticleVertex,
      fragmentShader: bgParticleFragment,
    })
    this.particles = new THREE.Points(this.particleGeo, this.particleMat)
    this.particles.renderOrder = -12
    this.particles.frustumCulled = false
    this.scene.add(this.particles)
  }

  onPointerMove(x: number, y: number, active: boolean): void {
    const nx = THREE.MathUtils.clamp(x / Math.max(1, this.width), 0, 1)
    const ny = THREE.MathUtils.clamp(1 - y / Math.max(1, this.height), 0, 1)

    this.targetMouseX = nx
    this.targetMouseY = ny
    this.mouseStrengthTarget = active ? 1 : 0

    if (!this.hasPointer) {
      this.mouseX = nx
      this.mouseY = ny
      this.prevMouseX = nx
      this.prevMouseY = ny
      this.hasPointer = true
    }
  }

  onClick(x: number, y: number): void {
    this.rippleX = THREE.MathUtils.clamp(x / Math.max(1, this.width), 0, 1)
    this.rippleY = THREE.MathUtils.clamp(
      1 - y / Math.max(1, this.height),
      0,
      1,
    )
    this.rippleTime = this.elapsedSec
  }

  onPointerLeave(): void {
    this.mouseStrengthTarget = 0
    this.hasPointer = false
    this.mouseVelX = 0
    this.mouseVelY = 0
  }

  resize(width: number, height: number, _dpr: number): void {
    this.width = Math.max(1, width)
    this.height = Math.max(1, height)

    this.bgMat.uniforms.u_res.value.set(this.width, this.height)
    this.particleMat.uniforms.uRes.value.set(this.width, this.height)
    this.terrainMesh.scale.set(this.width * 1.9, this.height * 1.9, 1)
  }

  update(
    renderer: THREE.WebGLRenderer,
    scrollY: number,
    scrollVelNorm: number,
    dtSec: number,
    active: boolean,
  ): boolean {
    const bgCfg = MOTION_CONFIG.webgl.background

    if (!this.fboInitialized) {
      this.clearFbo(renderer)
      this.fboInitialized = true
    }

    if (active) {
      this.elapsedSec += Math.min(dtSec, 0.08)
    }

    const dt60 = Math.min(Math.max(dtSec * 60, 0.1), 4)
    const mouseAlpha = 1 - Math.pow(1 - 0.28, dt60)
    const strengthAlpha = 1 - Math.pow(1 - 0.14, dt60)
    const scrollAlpha = 1 - Math.pow(1 - 0.08, dt60)

    this.prevMouseX = this.mouseX
    this.prevMouseY = this.mouseY
    this.mouseX += (this.targetMouseX - this.mouseX) * mouseAlpha
    this.mouseY += (this.targetMouseY - this.mouseY) * mouseAlpha
    this.mouseStrength +=
      ((active ? this.mouseStrengthTarget : 0) - this.mouseStrength) *
      strengthAlpha

    const dx = this.mouseX - this.prevMouseX
    const dy = this.mouseY - this.prevMouseY
    const invDt = 1 / Math.max(dt60, 0.2)
    if (active && this.mouseStrengthTarget > 0.5) {
      this.mouseVelX +=
        (THREE.MathUtils.clamp(dx * invDt * 18, -1.6, 1.6) - this.mouseVelX) *
        0.55
      this.mouseVelY +=
        (THREE.MathUtils.clamp(dy * invDt * 18, -1.6, 1.6) - this.mouseVelY) *
        0.55
    } else {
      const damp = Math.pow(0.84, dt60)
      this.mouseVelX *= damp
      this.mouseVelY *= damp
    }

    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1,
    )
    const targetScroll = THREE.MathUtils.clamp(scrollY / maxScroll, 0, 1)
    this.curScroll += (targetScroll - this.curScroll) * scrollAlpha

    // 1. Step Ping-Pong FBO Fluid Simulation
    if (active) {
      const fu = this.fboMat.uniforms
      fu.uPrevTex.value = this.readTarget.texture
      fu.uAspect.value = this.width / Math.max(1, this.height)
      fu.uMouse.value.set(this.mouseX, this.mouseY)
      fu.uPrevMouse.value.set(this.prevMouseX, this.prevMouseY)
      fu.uMouseVel.value.set(this.mouseVelX, this.mouseVelY)
      fu.uBrushActive.value = this.mouseStrength
      fu.uScrollVel.value = scrollVelNorm
      fu.uRipple.value.set(this.rippleX, this.rippleY, this.rippleTime)
      fu.uTime.value = this.elapsedSec
      fu.uRadius.value = bgCfg.fluidRadius
      fu.uDecay.value = bgCfg.fluidDecay
      fu.uStrength.value = bgCfg.fluidStrength
      fu.uDt.value = dt60

      const prevTarget = renderer.getRenderTarget()
      const prevClearColor = new THREE.Color()
      renderer.getClearColor(prevClearColor)
      const prevClearAlpha = renderer.getClearAlpha()

      renderer.setRenderTarget(this.writeTarget)
      renderer.setClearColor(0x000000, 0)
      renderer.render(this.fboScene, this.fboCamera)

      renderer.setRenderTarget(prevTarget)
      renderer.setClearColor(prevClearColor, prevClearAlpha)

      const tmp = this.readTarget
      this.readTarget = this.writeTarget
      this.writeTarget = tmp
    }

    // 2. Sync Aurora + Matrix Uniforms
    const bu = this.bgMat.uniforms
    bu.u_time.value = this.elapsedSec
    bu.u_mouse.value.set(this.mouseX, this.mouseY)
    bu.u_mouseStrength.value = this.mouseStrength
    bu.u_scroll.value = this.curScroll
    bu.u_scrollY.value = scrollY
    bu.u_ripple.value.set(this.rippleX, this.rippleY, this.rippleTime)
    bu.uFluidTex.value = this.readTarget.texture
    bu.uGridSize.value = bgCfg.gridSize
    bu.uGridRadius.value = bgCfg.gridRadius

    // 3. Sync 3D Topographic Silk Terrain
    this.terrainMesh.rotation.set(
      -0.62 + (this.mouseY - 0.5) * 0.14 * this.mouseStrength,
      (this.mouseX - 0.5) * 0.16 * this.mouseStrength,
      0,
    )
    const tu = this.terrainMat.uniforms
    tu.uTime.value = this.elapsedSec
    tu.uScroll.value = this.curScroll
    tu.uWaveStrength.value = bgCfg.waveStrength
    tu.uMouse.value.set(this.mouseX, this.mouseY)
    tu.uMouseStrength.value = this.mouseStrength
    tu.uFluidTex.value = this.readTarget.texture

    // 4. Sync 3D Fluid-Vortex Particles
    const pu = this.particleMat.uniforms
    pu.uTime.value = this.elapsedSec
    pu.uScrollY.value = scrollY
    pu.uCameraZ.value = MOTION_CONFIG.webgl.cameraZ
    pu.uMouse.value.set(this.mouseX, this.mouseY)
    pu.uMouseStrength.value = this.mouseStrength
    pu.uFluidTex.value = this.readTarget.texture

    return active
  }

  private clearFbo(renderer: THREE.WebGLRenderer): void {
    const prevTarget = renderer.getRenderTarget()
    const prevClearColor = new THREE.Color()
    renderer.getClearColor(prevClearColor)
    const prevClearAlpha = renderer.getClearAlpha()

    renderer.setClearColor(new THREE.Color(ZERO8_NORM, ZERO8_NORM, 0), 0)
    renderer.setRenderTarget(this.rtA)
    renderer.clear(true, false, false)
    renderer.setRenderTarget(this.rtB)
    renderer.clear(true, false, false)

    renderer.setRenderTarget(prevTarget)
    renderer.setClearColor(prevClearColor, prevClearAlpha)
  }

  dispose(scene: THREE.Scene): void {
    this.fboScene.remove(this.fboMesh)
    this.fboGeo.dispose()
    this.fboMat.dispose()
    this.rtA.dispose()
    this.rtB.dispose()

    scene.remove(this.bgMesh)
    this.bgGeo.dispose()
    this.bgMat.dispose()

    scene.remove(this.terrainMesh)
    this.terrainGeo.dispose()
    this.terrainMat.dispose()

    scene.remove(this.particles)
    this.particleGeo.dispose()
    this.particleMat.dispose()
  }
}
