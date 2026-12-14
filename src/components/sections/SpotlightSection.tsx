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

      <div className="px-[4vw] pb-[14vh]">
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

        {/* Compact Horizontal Caption Strip */}
        <aside className="spot-card mt-5 border border-line bg-surface/75 px-5 py-4">
          <div
            data-spot-row
            className="flex flex-wrap items-center justify-between gap-4"
          >
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tracking-[0.14em]">
                <span className="text-accent uppercase">
                  {category.code}.01 · {work.client}
                </span>
                <span className="text-muted">{work.spec}</span>
              </div>
              <h3 className="text-base font-medium text-fg md:text-lg">
                {work.title}
              </h3>
              <p className="text-xs text-muted md:text-sm">
                {work.description}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-4">
              <div className="hidden items-center gap-2 sm:flex">
                {work.palette.map((hex) => (
                  <span
                    key={hex}
                    className="h-3.5 w-3.5 rounded-full border border-line"
                    style={{ backgroundColor: hex }}
                    title={hex}
                    aria-hidden="true"
                  />
                ))}
              </div>

              <button
                type="button"
                data-cursor="link"
                onClick={() => open(categoryId, 0)}
                className="inline-flex shrink-0 items-center gap-2 border border-line px-4 py-2 font-mono text-xs tracking-[0.14em] text-fg uppercase transition-colors hover:border-accent hover:bg-accent hover:text-white"
              >
                <span>查看大图</span>
                <span>↗</span>
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}
