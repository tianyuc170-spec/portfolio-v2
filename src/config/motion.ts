/**
 * Centralized motion, layout-parallax, WebGL, cursor, and z-index tuning parameters.
 * Session 2 (Three.js / Custom Cursor) reads directly from `webgl` and `cursor` without refactoring components.
 */
export const MOTION_CONFIG = {
  lenis: {
    lerp: 0.085,
    wheelMultiplier: 0.9,
    touchMultiplier: 1.1,
    smoothWheel: true,
  },
  scrollTo: {
    duration: 1.6,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  },
  ease: {
    reveal: 'expo.out',
    soft: 'power3.out',
    inOut: 'power2.inOut',
  },
  duration: {
    heroChars: 1.4,
    heroLines: 1.1,
    reveal: 1.1,
    fade: 0.8,
    lightboxIn: 0.6,
    lightboxOut: 0.4,
    imageSwap: 0.5,
  },
  stagger: {
    chars: 0.04,
    lines: 0.09,
    cards: 0.08,
  },
  scrollTrigger: {
    revealStart: 'top 82%',
    pinScrub: 1,
    parallaxScrub: true,
    stackScrub: true,
  },
  parallax: {
    // Subtle in-frame vertical parallax (yPercent) for poster row images
    posterInner: 4,
    posterInnerScale: 1.1,
  },
  spatialStack: {
    scaleTo: 0.88,
    dimTo: 0.7,
  },
  spotlight: {
    imageScaleFrom: 1.18,
  },
  refresh: {
    debounceMs: 250,
  },
  media: {
    desktop: '(min-width: 768px)',
    reduceMotion: '(prefers-reduced-motion: reduce)',
    finePointer: '(hover: hover) and (pointer: fine)',
    anyFinePointer: '(any-hover: hover) and (any-pointer: fine)',
    coarsePointer: '(pointer: coarse)',
  },
  // Reserved for Session 2 Three.js single-canvas shader layer
  webgl: {
    maxDpr: 2, // 全屏 canvas 像素比上限
    cameraZ: 800,
    velocityLerp: 0.12, // 滚动速度平滑（供背景点阵拉伸）
    maxVelocity: 60, // px/帧 封顶，用于归一化
    idleEpsilon: 0.001,
    heroRadius: 620, // 首屏 3D 弧面画廊圆柱半径
    heroParallaxStrength: 0.22, // 首屏 3D 摄像机鼠标视差倾角强度
    bendStrength: 0.36, // 作品曲面弧度与滚动弯曲强度
    heroAutoSpeed: 0.14, // 首屏 3D 画廊极慢速自动巡航角速度 (rad/s)
    heroDragSensitivity: 2.5, // 首屏横向拖动灵敏度
    heroHoverZ: 68, // 悬停作品沿 Z 轴前推距离
    heroHoverScale: 1.075, // 悬停作品放大比例
    background: {
      fboSize: 256, // Ping-Pong 流体 FBO 分辨率
      fluidRadius: 0.06, // 鼠标流体笔刷半径
      fluidDecay: 0.968, // 流体尾迹衰减
      fluidStrength: 0.85, // 鼠标/滚动流体注入强度
      gridSize: 28, // 点阵间距 px
      gridRadius: 320, // 鼠标点阵显影半径 px
      waveStrength: 1.0, // 3D 地形丝绸波纹起伏强度
      particleCount: 320, // 3D 流体涡旋粒子数量
      dotRadius: 0.9, // px
      dotAlpha: 0.09,
      cursorRadius: 220, // 鼠标影响半径 px
      pushStrength: 14, // 点被推开距离 px
      dotGrow: 1.9, // 影响区点放大倍数
      accentMix: 0.85, // 影响区点染强调色比例
      glowAlpha: 0.05, // 鼠标柔光
      mouseLerp: 0.22,
      trailStrength: 0.6, // 鼠标速度拖尾
      scrollParallax: 0.35,
      scrollStretch: 0.6, // 滚动速度纵向拉伸点
    },
  },
  // Reserved for Session 2 custom magnetic cursor
  cursor: {
    ringDuration: 0.1,
    ease: 'power2.out',
    dotSize: 6,
    ringSize: 34,
    hoverScale: 1.55, // link 状态外环放大倍数
    capsuleWidth: 88,
    capsuleHeight: 36,
    morphDuration: 0.22,
    magneticStrength: 0.22, // 外环被吸向元素中心的比例
    pressScale: 0.86,
    showDuration: 0.15,
    labels: { view: 'VIEW' },
  },
  zIndex: {
    webgl: 0,
    main: 10,
    header: 40,
    lightbox: 100,
    cursor: 110,
  },
} as const
