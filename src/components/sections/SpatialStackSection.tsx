import { useRef } from 'react'
import { MOTION_CONFIG } from '../../config/motion.ts'
import { useLightbox } from '../../context/LightboxContext.tsx'
import { getCategory, getWorksByCategory } from '../../data/works.ts'
import { gsap, useGSAP } from '../../lib/gsap.ts'
import { SectionHeader } from '../ui/SectionHeader.tsx'
import { WorkMedia } from '../ui/WorkMedia.tsx'

export function SpatialStackSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const { open } = useLightbox()

  const category = getCategory('culture')
  const items = getWorksByCategory('culture')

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

          const panels = root.querySelectorAll<HTMLElement>('.spatial-panel')
          panels.forEach((panel, index) => {
            const nextPanel = panels[index + 1]
            if (!nextPanel) return

            const inner = panel.querySelector('.panel-inner')
            const dim = panel.querySelector('.panel-dim')

            if (inner) {
              gsap.to(inner, {
                scale: MOTION_CONFIG.spatialStack.scaleTo,
                yPercent: -6,
                opacity: 0,
                ease: 'none',
                scrollTrigger: {
                  trigger: nextPanel,
                  start: 'top bottom',
                  end: 'top 15%',
                  scrub: MOTION_CONFIG.scrollTrigger.stackScrub,
                },
              })
            }

            if (dim) {
              gsap.to(dim, {
                opacity: MOTION_CONFIG.spatialStack.dimTo,
                ease: 'none',
                scrollTrigger: {
                  trigger: nextPanel,
                  start: 'top bottom',
                  end: 'top top',
                  scrub: MOTION_CONFIG.scrollTrigger.stackScrub,
                },
              })
            }
          })
        },
      )
    },
    { scope: sectionRef },
  )

  return (
    <section id="culture" ref={sectionRef} className="relative bg-transparent">
      <SectionHeader category={category} />

      <div className="relative pb-[10vh]">
        {items.map((work, index) => (
          <div
            key={work.id}
            className="spatial-panel pointer-events-none sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden bg-transparent px-[4vw]"
          >
            <div
              className="panel-inner pointer-events-auto relative will-change-transform"
              style={{
                width: `min(92vw, calc(72svh * ${work.aspectRatio}))`,
              }}
            >
              <button
                type="button"
                data-cursor="view"
                onClick={() => open('culture', index)}
                className="group relative block w-full rounded-xl border border-white/70 bg-white/82 p-3 text-left shadow-[0_24px_60px_rgba(15,23,42,0.10)] backdrop-blur-md md:p-4"
              >
                <span className="work-hover-float relative block overflow-hidden">
                  <WorkMedia work={work} />
                  <span
                    className="panel-dim pointer-events-none absolute inset-0 bg-canvas opacity-0"
                    aria-hidden="true"
                  />
                </span>

                <span className="mt-4 flex flex-wrap items-baseline justify-between gap-3 border-t border-line pt-3">
                  <span className="font-mono text-[11px] tracking-[0.18em] text-accent">
                    {category.code}.{String(index + 1).padStart(2, '0')} /{' '}
                    {String(items.length).padStart(2, '0')}
                  </span>
                  <span className="text-sm font-medium text-fg md:text-base">
                    {work.title}
                  </span>
                  <span className="font-mono text-[11px] text-muted">
                    {work.client}
                  </span>
                </span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
