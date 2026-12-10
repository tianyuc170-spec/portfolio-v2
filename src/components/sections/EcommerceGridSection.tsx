import { useRef, type CSSProperties } from 'react'
import { MOTION_CONFIG } from '../../config/motion.ts'
import { useLightbox } from '../../context/LightboxContext.tsx'
import { getCategory, getWorksByCategory, type Work } from '../../data/works.ts'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap.ts'
import { SectionHeader } from '../ui/SectionHeader.tsx'

const ECOM_ROWS: string[][] = [
  ['ecom-provocativo-abyss-stand', 'ecom-ipad-keyboard', 'ecom-harman-speaker'],
  ['ecom-ing-earbuds', 'ecom-cordless-drill', 'ecom-rattan-lounge-chair'],
  [
    'ecom-aesop-body-balm',
    'ecom-bosch-coffee-maker',
    'ecom-niolife-tumbler',
    'ecom-robot-vacuum',
  ],
]

interface CaseModuleSpec {
  code: string
  title: string
  spec: string
}

interface LongCaseMeta {
  badge: string
  eyebrow: string
  modules: readonly CaseModuleSpec[]
}

const DEFAULT_LONG_CASE_META: LongCaseMeta = {
  badge: '↕ FULL CASE · 电商全案长图 · 框内可滚',
  eyebrow: 'FEATURED CASE STUDY',
  modules: [],
}

const ECOM_CASE_META: Record<string, LongCaseMeta> = {
  'ecom-amazon-aura-dome-case': {
    badge: '↕ AMAZON FULL CASE · 亚马逊全案长图 · 框内可滚',
    eyebrow: 'AMAZON CROSS-BORDER CASE',
    modules: [
      {
        code: '01',
        title: '7-Image Conversion Gallery',
        spec: '2000 × 2000 · 纯白底主图 + 6 张卖点/场景副图',
      },
      {
        code: '02',
        title: 'Premium A+ Mobile Modules',
        spec: '600 × 450 · 7 组移动端自适应展示模块',
      },
      {
        code: '03',
        title: 'Premium A+ Desktop Experience',
        spec: '1464 × 600 · 7 屏全宽品牌叙事页面',
      },
    ],
  },
  'ecom-pdd-ripple-speaker-case': {
    badge: '↕ PDD FULL CASE · 拼多多全套 11 张长图 · 框内可滚',
    eyebrow: 'DOMESTIC E-COMMERCE CASE',
    modules: [
      {
        code: '01',
        title: '6 张高转化主图套图',
        spec: '800 × 800 · 营销首图置顶 + 4 卖点场景 + 纯白底图',
      },
      {
        code: '02',
        title: '5 屏沉浸式详情页',
        spec: '800px 宽 · 声场架构 / 精工材质 / 空间光影 / 触控',
      },
      {
        code: '03',
        title: '转化信息与规格清单',
        spec: '活动价锚点 / 卖点图标系统 / 完整参数与包装清单',
      },
    ],
  },
}

export function EcommerceGridSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const { open } = useLightbox()

  const category = getCategory('ecommerce')
  const items = getWorksByCategory('ecommerce')

  const longCaseItems = items.filter((w) => w.isLongScroll)
  const gridItems = items.filter((w) => !w.isLongScroll)

  const workById = new Map(gridItems.map((w) => [w.id, w]))
  const indexById = new Map(items.map((w, idx) => [w.id, idx]))
  const usedIds = new Set<string>()

  const rows: Work[][] = ECOM_ROWS.map((rowIds) => {
    const resolved: Work[] = []
    for (const id of rowIds) {
      const work = workById.get(id)
      if (work) {
        resolved.push(work)
        usedIds.add(id)
      }
    }
    return resolved
  }).filter((row) => row.length > 0)

  const remaining = gridItems.filter((w) => !usedIds.has(w.id))
  if (remaining.length > 0) {
    rows.push(remaining)
  }

  useGSAP(
    () => {
      const root = sectionRef.current
      if (!root) return

      const mm = gsap.matchMedia()
      mm.add(
        {
          reduceMotion: MOTION_CONFIG.media.reduceMotion,
        },
        (ctx) => {
          const { reduceMotion } = ctx.conditions as { reduceMotion: boolean }
          if (reduceMotion) return

          const cards = root.querySelectorAll('.ecom-card')
          if (cards.length === 0) return

          gsap.set(cards, { y: 40, opacity: 0 })
          ScrollTrigger.batch(cards, {
            start: 'top 88%',
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                y: 0,
                opacity: 1,
                stagger: MOTION_CONFIG.stagger.cards,
                duration: MOTION_CONFIG.duration.fade,
                ease: MOTION_CONFIG.ease.soft,
                overwrite: true,
              }),
          })
        },
      )
    },
    { scope: sectionRef },
  )

  return (
    <section
      id="ecommerce"
      ref={sectionRef}
      className="relative bg-transparent pb-[16vh]"
    >
      <SectionHeader category={category} />

      {longCaseItems.length > 0 && (
        <div className="mb-10 px-[4vw] md:mb-12">
          <div className="mb-6 flex items-baseline justify-between border-b border-line/70 pb-3">
            <span className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase">
              04 / FULL-FUNNEL CASE STUDIES · 跨境与国内电商全案长图
            </span>
            <span className="font-mono text-[11px] tracking-[0.14em] text-muted">
              {longCaseItems.length} FULL CASES
            </span>
          </div>

          <div className="flex flex-col gap-8">
            {longCaseItems.map((work) => {
              const index = indexById.get(work.id) ?? 0
              const caseMeta = ECOM_CASE_META[work.id] ?? DEFAULT_LONG_CASE_META
              return (
                <article
                  key={work.id}
                  className="ecom-card overflow-hidden border border-line/80 bg-surface"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    {/* Left: Independent Scrollable Long-Case Preview */}
                    <div className="relative border-b border-line/70 bg-[#111216] lg:col-span-7 lg:border-r lg:border-b-0">
                      <div
                        data-lenis-prevent
                        className="h-[460px] w-full overflow-y-auto overscroll-contain sm:h-[520px] lg:h-[580px]"
                      >
                        <img
                          src={work.src}
                          alt={work.alt}
                          width={work.width}
                          height={work.height}
                          loading="lazy"
                          decoding="async"
                          data-cursor="view"
                          onClick={() => open('ecommerce', index)}
                          className="mx-auto block h-auto w-full max-w-[800px] cursor-zoom-in lg:max-w-none"
                        />
                      </div>

                      <span className="pointer-events-none absolute top-3 left-3 border border-white/15 bg-black/75 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-white/90 uppercase backdrop-blur-xs">
                        {caseMeta.badge}
                      </span>

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-24 items-end justify-end bg-gradient-to-t from-black/80 via-black/35 to-transparent p-4">
                        <button
                          type="button"
                          data-cursor="link"
                          onClick={() => open('ecommerce', index)}
                          className="pointer-events-auto inline-flex items-center gap-2 border border-white/25 bg-black/75 px-3.5 py-2 font-mono text-[11px] tracking-[0.14em] text-white uppercase backdrop-blur-xs transition-colors hover:border-accent hover:bg-accent"
                        >
                          <span>全屏阅览 FULLSCREEN</span>
                          <span>↗</span>
                        </button>
                      </div>
                    </div>

                    {/* Right: Structured Case Study Spec Sheet */}
                    <div className="flex flex-col justify-between gap-6 p-6 md:p-8 lg:col-span-5">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] tracking-[0.14em]">
                          <span className="text-accent uppercase">
                            04.{String(index + 1).padStart(2, '0')} ·{' '}
                            {caseMeta.eyebrow}
                          </span>
                          <span className="text-muted">
                            {work.client} · {work.year}
                          </span>
                        </div>

                        <h3 className="mt-3 text-xl font-medium leading-snug text-fg md:text-2xl">
                          {work.title}
                        </h3>
                        <p className="mt-1.5 font-mono text-xs text-muted">
                          {work.subtitle}
                        </p>

                        <p className="mt-4 text-sm leading-relaxed text-fg/80">
                          {work.description}
                        </p>

                        {caseMeta.modules.length > 0 && (
                          <div className="mt-6 border-t border-line/70">
                            {caseMeta.modules.map((mod) => (
                              <div
                                key={mod.code}
                                className="flex flex-col gap-1 border-b border-line/50 py-3 text-xs sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                              >
                                <div className="flex min-w-0 items-baseline gap-2.5">
                                  <span className="shrink-0 font-mono text-[11px] text-accent">
                                    {mod.code}
                                  </span>
                                  <span className="font-medium text-fg">
                                    {mod.title}
                                  </span>
                                </div>
                                <span className="font-mono text-[11px] text-muted sm:text-right">
                                  {mod.spec}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div className="flex flex-wrap gap-1.5">
                            {work.tags.map((tag) => (
                              <span
                                key={tag}
                                className="border border-line px-2 py-0.5 text-[11px] text-fg/80"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center gap-3">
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

                        <button
                          type="button"
                          data-cursor="link"
                          onClick={() => open('ecommerce', index)}
                          className="flex w-full items-center justify-between border border-line bg-canvas px-4 py-3 font-mono text-xs tracking-[0.14em] text-fg uppercase transition-colors hover:border-accent hover:bg-accent hover:text-white"
                        >
                          <span>展开沉浸式高清长图阅览 · VIEW FULL CASE</span>
                          <span>↗</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}

      <div className="mb-6 px-[4vw]">
        <div className="flex items-baseline justify-between border-b border-line/70 pb-3">
          <span className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase">
            04 / KEY VISUALS · 单品主视觉与场景渲染
          </span>
          <span className="font-mono text-[11px] tracking-[0.14em] text-muted">
            {gridItems.length} WORKS
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-6 px-[4vw] md:gap-[2vw]">
        {rows.map((row, rowIndex) => (
          <div
            key={`ecom-row-${rowIndex}`}
            className="flex flex-col gap-6 md:flex-row md:items-stretch md:gap-[1.5vw]"
          >
            {row.map((work) => {
              const index = indexById.get(work.id) ?? 0
              const displayRatio = work.isLongScroll ? 0.8 : work.aspectRatio
              return (
                <div
                  key={work.id}
                  className="relative z-0 min-w-0 hover:z-20 md:[flex:var(--r)_1_0%]"
                  style={{ '--r': displayRatio } as CSSProperties}
                >
                  <button
                    type="button"
                    data-cursor="view"
                    onClick={() => open('ecommerce', index)}
                    className="ecom-card work-hover-float group relative flex h-full w-full flex-col overflow-hidden border border-line/70 bg-surface text-left"
                  >
                    <span
                      className="relative block w-full overflow-hidden bg-surface"
                      style={{ aspectRatio: displayRatio }}
                    >
                      <img
                        src={work.src}
                        alt={work.alt}
                        width={work.width}
                        height={work.height}
                        loading="lazy"
                        decoding="async"
                        className={`h-full w-full object-cover ${work.isLongScroll ? 'object-top' : 'object-center'}`}
                      />
                      <span className="absolute top-3 left-3 border border-line/80 bg-canvas/80 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-fg uppercase backdrop-blur-xs">
                        {work.isLongScroll
                          ? '↕ LONG PAGE · 长图详情'
                          : '◰ KEY VISUAL · 主图'}
                      </span>
                    </span>

                    <span className="flex flex-1 flex-col justify-between border-t border-line/50 p-5">
                      <span className="block">
                        <span className="flex items-center justify-between gap-3 font-mono text-[11px] tracking-[0.14em] text-accent">
                          <span>04.{String(index + 1).padStart(2, '0')}</span>
                          <span className="truncate text-muted">
                            {work.client}
                          </span>
                        </span>
                        <span className="mt-1.5 line-clamp-2 block text-sm font-medium text-fg md:text-base">
                          {work.title}
                        </span>
                      </span>
                      <span className="mt-3 inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-fg/75 uppercase transition-colors group-hover:text-accent">
                        {work.isLongScroll
                          ? '点击查看完整长图 / VIEW FULL →'
                          : '点击查看大图 / VIEW FULL →'}
                      </span>
                    </span>
                  </button>
                </div>
              )
            })}
          </div>
        ))}
      </div>

      {/* Dedicated Full-Width Horizontal 4-Column Production Standards Strip */}
      <div className="mt-10 px-[4vw]">
        <div className="ecom-card border border-line bg-surface p-6 md:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-line pb-4">
            <div className="flex flex-wrap items-baseline gap-4">
              <p className="font-mono text-[11px] tracking-[0.18em] text-accent uppercase">
                04 / STANDARDS
              </p>
              <h3 className="text-lg font-medium text-fg">
                交付标准与多端规范
              </h3>
            </div>
            <span className="font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
              {category.formats.join(' · ')}
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {category.standards.map((std, i) => (
              <div key={std} className="space-y-2">
                <span className="block font-mono text-[11px] tracking-[0.14em] text-accent">
                  0{i + 1}
                </span>
                <p className="text-xs leading-relaxed text-muted md:text-sm">
                  {std}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
