import { useRef } from 'react'
import { MOTION_CONFIG } from '../../config/motion.ts'
import { useLightbox } from '../../context/LightboxContext.tsx'
import { getCategory, getWorksByCategory } from '../../data/works.ts'
import { gsap, useGSAP } from '../../lib/gsap.ts'
import { SectionHeader } from '../ui/SectionHeader.tsx'
import { WorkMedia } from '../ui/WorkMedia.tsx'

interface SpotlightSectionProps {
  categoryId: 'interior'
}

export function SpotlightSection({ categoryId }: SpotlightSectionProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const { open } = useLightbox()

  const category = getCategory(categoryId)
  const items = getWorksByCategory(categoryId)
  const work = items[0]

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

          const frame = root.querySelector('.spot-frame')
          const img = root.querySelector('.spot-frame img')
          if (frame) {
            gsap.fromTo(
              frame,
              { clipPath: 'inset(10% 8% 10% 8%)' },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                ease: 'none',
                scrollTrigger: {
                  trigger: frame,
                  start: 'top 90%',
                  end: 'center 55%',
                  scrub: true,
                },
              },
            )
          }

          if (img && frame) {
            gsap.fromTo(
              img,
              { scale: MOTION_CONFIG.spotlight.imageScaleFrom },
              {
                scale: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: frame,
                  start: 'top 90%',
                  end: 'center 55%',
                  scrub: true,
                },
              },
            )
          }

          const rows = root.querySelectorAll('[data-spot-row]')
          if (rows.length > 0) {
            gsap.from(rows, {
              y: 20,
              opacity: 0,
              stagger: MOTION_CONFIG.stagger.cards,
              duration: MOTION_CONFIG.duration.fade,
              ease: MOTION_CONFIG.ease.soft,
              scrollTrigger: {
                trigger: root.querySelector('.spot-card'),
                start: MOTION_CONFIG.scrollTrigger.revealStart,
                once: true,
              },
            })
          }
        },
      )
    },
    { scope: sectionRef },
  )

  if (!work) return null

  return (
    <section
      id={categoryId}
      ref={sectionRef}
      className="relative bg-transparent"
    >
      <SectionHeader category={category} />

      <div className="px-[4vw] pb-[16vh]">
        {/* Full-Width Cinema Hero Visual Frame */}
        <button
          type="button"
          data-cursor="view"
          onClick={() => open(categoryId, 0)}
          className="work-hover-float-lg group block w-full text-left"
        >
          <span className="spot-frame block overflow-hidden">
            <WorkMedia work={work} webgl />
          </span>
        </button>

        {/* Horizontal 12-Column Editorial Specification Sheet */}
        <aside className="spot-card mt-8 border border-line bg-surface/75 p-6 md:p-8">
          {/* Top Bar */}
          <div
            data-spot-row
            className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5"
          >
            <div>
              <p className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
                {category.code} / {category.titleEn}
              </p>
              <h3 className="mt-1.5 text-lg font-medium text-fg md:text-2xl">
                {work.title}
              </h3>
              <p className="mt-1 font-mono text-xs text-muted">
                {work.subtitle}
              </p>
            </div>

            <button
              type="button"
              data-cursor="link"
              onClick={() => open(categoryId, 0)}
              className="inline-flex shrink-0 items-center gap-3 border border-line px-4 py-2.5 font-mono text-xs tracking-[0.16em] text-fg uppercase transition-colors hover:border-accent hover:bg-accent hover:text-white"
            >
              <span>查看大图 VIEW FULL</span>
              <span>↗</span>
            </button>
          </div>

          {/* 3-Column Body */}
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Col 1: Project Overview & Palette */}
            <div data-spot-row className="lg:col-span-4">
              <p className="font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                OVERVIEW / 项目说明
              </p>
              <p className="mt-2 text-sm leading-relaxed text-fg/85">
                {work.description}
              </p>

              <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
                {work.palette.map((hex) => (
                  <div key={hex} className="flex items-center gap-2">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-line"
                      style={{ backgroundColor: hex }}
                      aria-hidden="true"
                    />
                    <span className="font-mono text-[10px] text-muted uppercase">
                      {hex}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Col 2: Key Specs */}
            <div
              data-spot-row
              className="lg:col-span-3 lg:border-l lg:border-line lg:pl-8"
            >
              <dl className="space-y-3.5 text-xs">
                <div>
                  <dt className="font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                    SPEC / 规格
                  </dt>
                  <dd className="mt-1 text-fg/90">{work.spec}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <div>
                    <dt className="font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                      CLIENT / 客户
                    </dt>
                    <dd className="mt-1 text-fg/90">{work.client}</dd>
                  </div>
                  <div className="text-right">
                    <dt className="font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                      YEAR / 年份
                    </dt>
                    <dd className="mt-1 font-mono text-fg/90">{work.year}</dd>
                  </div>
                </div>
                <div>
                  <dt className="font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                    DELIVERABLES / 交付格式
                  </dt>
                  <dd className="mt-1 font-mono text-[11px] text-fg/80">
                    {category.formats.join(' · ')}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Col 3: Craft Standards (2x2 Grid) */}
            <div
              data-spot-row
              className="lg:col-span-5 lg:border-l lg:border-line lg:pl-8"
            >
              <p className="font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                STANDARDS / 工艺与交付标准
              </p>
              <ol className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {category.standards.map((std, i) => (
                  <li
                    key={std}
                    className="flex gap-2.5 text-xs leading-relaxed text-muted"
                  >
                    <span className="font-mono text-[10px] text-accent">
                      0{i + 1}
                    </span>
                    <span>{std}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}
