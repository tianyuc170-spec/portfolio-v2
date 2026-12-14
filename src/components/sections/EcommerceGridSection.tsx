import { useRef, type CSSProperties } from 'react'
import { MOTION_CONFIG } from '../../config/motion.ts'
import { useLightbox } from '../../context/LightboxContext.tsx'
import {
  getCategory,
  getWorksByCategory,
  type Work,
} from '../../data/works.ts'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap.ts'
import { SectionHeader } from '../ui/SectionHeader.tsx'

const ECOM_KV_ROWS: string[][] = [
  [
    'ecom-vetiver-studio',
    'ecom-vetiver-mist',
    'ecom-vetiver-travertine',
    'ecom-koyo-frosted',
  ],
  ['xhs-lumiere-camellia-oil', 'xhs-n04-luxury-camellia-oil'],
  [
    'solene-paris-serum-kv',
    'solene-paris-serum-review',
    'maison-eclat-jewelry-kv',
  ],
  ['ecom-vetiver-water', 'ecom-harman-speaker'],
  ['ecom-ing-earbuds', 'ecom-robot-vacuum'],
  ['ecom-provocativo-abyss-stand', 'ecom-ipad-keyboard', 'ecom-cordless-drill'],
  [
    'ecom-aesop-body-balm',
    'ecom-bosch-coffee-maker',
    'ecom-rattan-lounge-chair',
    'ecom-niolife-tumbler',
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
  badge: '↕ 可滚动全案长图',
  eyebrow: 'CASE STUDY',
  modules: [],
}

const ECOM_CASE_META: Record<string, LongCaseMeta> = {
  'ecom-amazon-aura-dome-case': {
    badge: '↕ 可滚动全案长图',
    eyebrow: 'AMAZON CASE',
    modules: [
      {
        code: '01',
        title: '7-Image Gallery',
        spec: '2000 × 2000 · 主图 + 卖点副图',
      },
      {
        code: '02',
        title: 'Mobile A+',
        spec: '600 × 450 · 7 组模块',
      },
      {
        code: '03',
        title: 'Desktop Premium A+',
        spec: '1464 × 600 · 7 屏全宽',
      },
    ],
  },
  'ecom-pdd-ripple-speaker-case': {
    badge: '↕ 可滚动全案长图',
    eyebrow: 'PDD FULL SUITE',
    modules: [
      {
        code: '01',
        title: '6 张促转主图',
        spec: '800 × 800 · 营销首图置顶',
      },
      {
        code: '02',
        title: '5 屏详情页',
        spec: '800px 宽 · 声场 / 材质 / 触控',
      },
      {
        code: '03',
        title: '规格与清单',
        spec: '卖点图标 / 参数对比表',
      },
    ],
  },
}

export function EcommerceGridSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const { open } = useLightbox()

  const category = getCategory('ecommerce')
  const items = getWorksByCategory('ecommerce')

  const workById = new Map(items.map((w) => [w.id, w]))
  const indexById = new Map(items.map((w, idx) => [w.id, idx]))

  const longCaseWorks = items.filter((w) => w.isLongScroll)
  const kvWorks = items.filter((w) => !w.isLongScroll)

  const usedKvIds = new Set<string>()
  const kvRows: Work[][] = ECOM_KV_ROWS.map((rowIds) => {
    const resolved: Work[] = []
    for (const id of rowIds) {
      const work = workById.get(id)
      if (work && !work.isLongScroll) {
        resolved.push(work)
        usedKvIds.add(id)
      }
    }
    return resolved
  }).filter((r) => r.length > 0)

  const remainingKv = kvWorks.filter((w) => !usedKvIds.has(w.id))
  if (remainingKv.length > 0) {
    kvRows.push(remainingKv)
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
      className="relative bg-transparent pb-[14vh]"
    >
      <SectionHeader category={category} />

      <div className="space-y-12 px-[4vw] md:space-y-16">
        {longCaseWorks.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-end justify-between border-b border-line/80 pb-3">
              <div>
                <p className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
                  {category.code} / FULL-FUNNEL CASE STUDIES
                </p>
                <h3 className="mt-1 text-lg font-medium text-fg md:text-xl">
                  电商全案长图
                </h3>
              </div>
              <span className="shrink-0 font-mono text-[11px] tracking-[0.14em] text-muted">
                {longCaseWorks.length} CASES
              </span>
            </div>

            <div className="flex flex-col gap-8">
              {longCaseWorks.map((work) => {
                const index = indexById.get(work.id) ?? 0
                const caseMeta =
                  ECOM_CASE_META[work.id] ?? DEFAULT_LONG_CASE_META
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
                            className="pointer-events-auto inline-flex items-center gap-1.5 border border-white/25 bg-black/75 px-3 py-1.5 font-mono text-[11px] tracking-[0.14em] text-white uppercase backdrop-blur-xs transition-colors hover:border-accent hover:bg-accent"
                          >
                            <span>全屏</span>
                            <span>↗</span>
                          </button>
                        </div>
                      </div>

                      {/* Right: Compact Case Study Spec Sheet */}
                      <div className="flex flex-col justify-between gap-5 p-6 md:p-7 lg:col-span-5">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] tracking-[0.14em]">
                            <span className="text-accent uppercase">
                              {category.code}.
                              {String(index + 1).padStart(2, '0')} ·{' '}
                              {caseMeta.eyebrow}
                            </span>
                            <span className="text-muted">
                              {work.client} · {work.year}
                            </span>
                          </div>

                          <h4 className="mt-2.5 text-xl font-medium leading-snug text-fg md:text-2xl">
                            {work.title}
                          </h4>

                          <p className="mt-3 text-sm leading-relaxed text-fg/80">
                            {work.description}
                          </p>

                          {caseMeta.modules.length > 0 && (
                            <div className="mt-5 border-t border-line/70">
                              {caseMeta.modules.map((mod) => (
                                <div
                                  key={mod.code}
                                  className="flex flex-col gap-1 border-b border-line/50 py-2.5 text-xs sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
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

                            <div className="flex flex-wrap items-center gap-2.5">
                              {work.palette.map((hex) => (
                                <span
                                  key={hex}
                                  className="inline-flex items-center gap-1 font-mono text-[10px] text-muted uppercase"
                                >
                                  <span
                                    className="h-2.5 w-2.5 rounded-full border border-line"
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
                            className="flex w-full items-center justify-between border border-line bg-canvas px-4 py-2.5 font-mono text-xs tracking-[0.14em] text-fg uppercase transition-colors hover:border-accent hover:bg-accent hover:text-white"
                          >
                            <span>全屏阅览长图</span>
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

        {kvRows.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-end justify-between border-b border-line/80 pb-3">
              <div>
                <p className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
                  {category.code} / KEY VISUALS
                </p>
                <h3 className="mt-1 text-lg font-medium text-fg md:text-xl">
                  单品主视觉与场景渲染
                </h3>
              </div>
              <span className="shrink-0 font-mono text-[11px] tracking-[0.14em] text-muted">
                {kvWorks.length} WORKS
              </span>
            </div>

            <div className="flex flex-col gap-5 md:gap-[1.75vw]">
              {kvRows.map((row, rowIndex) => (
                <div
                  key={`ecom-kv-row-${rowIndex}`}
                  className="flex flex-col gap-5 md:flex-row md:items-stretch md:gap-[1.5vw]"
                >
                  {row.map((work) => {
                    const index = indexById.get(work.id) ?? 0
                    const displayRatio = work.isLongScroll
                      ? 0.8
                      : work.aspectRatio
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
                          </span>

                          <span className="flex flex-1 flex-col justify-between border-t border-line/50 p-3.5">
                            <span className="block">
                              <span className="flex items-center justify-between gap-2 font-mono text-[11px] tracking-[0.14em] text-accent">
                                <span>
                                  {category.code}.
                                  {String(index + 1).padStart(2, '0')}
                                </span>
                                <span className="truncate text-muted">
                                  {work.client}
                                </span>
                              </span>
                              <span className="mt-1 line-clamp-1 block text-sm font-medium text-fg transition-colors group-hover:text-accent">
                                {work.title}
                              </span>
                            </span>
                          </span>
                        </button>
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
