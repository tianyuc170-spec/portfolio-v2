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

export function EcommerceGridSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const { open } = useLightbox()

  const category = getCategory('ecommerce')
  const items = getWorksByCategory('ecommerce')

  const workById = new Map(items.map((w) => [w.id, w]))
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

  const remaining = items.filter((w) => !usedIds.has(w.id))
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
