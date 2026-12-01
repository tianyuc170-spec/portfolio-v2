import { useRef } from 'react'
import { MOTION_CONFIG } from '../../config/motion.ts'
import type { Category } from '../../data/works.ts'
import { gsap, SplitText, useGSAP } from '../../lib/gsap.ts'

interface SectionHeaderProps {
  category: Category
}

export function SectionHeader({ category }: SectionHeaderProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const enTitleRef = useRef<HTMLHeadingElement>(null)

  useGSAP(
    () => {
      const root = containerRef.current
      const h2 = enTitleRef.current
      if (!root || !h2) return

      const mm = gsap.matchMedia()
      mm.add(
        {
          reduceMotion: MOTION_CONFIG.media.reduceMotion,
        },
        (ctx) => {
          const { reduceMotion } = ctx.conditions as { reduceMotion: boolean }
          if (reduceMotion) return

          SplitText.create(h2, {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 110,
                stagger: MOTION_CONFIG.stagger.lines,
                duration: MOTION_CONFIG.duration.reveal,
                ease: MOTION_CONFIG.ease.reveal,
                scrollTrigger: {
                  trigger: h2,
                  start: MOTION_CONFIG.scrollTrigger.revealStart,
                  once: true,
                },
              }),
          })

          const lines = root.querySelectorAll('[data-line]')
          if (lines.length > 0) {
            gsap.from(lines, {
              yPercent: 110,
              stagger: MOTION_CONFIG.stagger.lines,
              duration: MOTION_CONFIG.duration.reveal,
              ease: MOTION_CONFIG.ease.reveal,
              scrollTrigger: {
                trigger: root,
                start: MOTION_CONFIG.scrollTrigger.revealStart,
                once: true,
              },
            })
          }

          const fades = root.querySelectorAll('[data-fade]')
          if (fades.length > 0) {
            gsap.from(fades, {
              y: 24,
              opacity: 0,
              stagger: MOTION_CONFIG.stagger.cards,
              duration: MOTION_CONFIG.duration.fade,
              ease: MOTION_CONFIG.ease.soft,
              scrollTrigger: {
                trigger: root,
                start: MOTION_CONFIG.scrollTrigger.revealStart,
                once: true,
              },
            })
          }
        },
      )
    },
    { scope: containerRef },
  )

  return (
    <div ref={containerRef} className="px-[4vw] pt-[16vh] pb-[7vh]">
      <div className="flex items-center justify-between border-t border-line pt-4 font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
        <span>
          {category.code} — {category.titleEn}
        </span>
        <span>{String(category.count).padStart(2, '0')} WORKS</span>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12 md:items-end">
        <div className="md:col-span-4" data-fade>
          <p className="font-display text-[clamp(4.5rem,13vw,11.5rem)] leading-[0.8] font-semibold tracking-[-0.05em] text-fg">
            {category.code}
            <span className="text-accent">.</span>
          </p>
        </div>

        <div className="md:col-span-8">
          <h2
            ref={enTitleRef}
            className="font-display text-[clamp(2rem,4.4vw,4.25rem)] leading-[0.95] font-semibold tracking-[-0.03em] text-fg uppercase"
          >
            {category.titleEn}
          </h2>

          <p className="mt-4 text-[clamp(1.25rem,2.2vw,2rem)] font-medium tracking-[-0.01em] text-fg">
            <span className="block overflow-hidden">
              <span className="block" data-line>
                {category.titleZh}
              </span>
            </span>
          </p>

          <p
            className="mt-4 max-w-xl text-sm leading-relaxed text-muted md:text-base"
            data-fade
          >
            {category.summary}
          </p>

          <div
            className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line/60 pt-4"
            data-fade
          >
            <div className="flex flex-wrap gap-2">
              {category.deliverables.map((item) => (
                <span
                  key={item}
                  className="border border-line px-2.5 py-1 text-xs text-fg/85"
                >
                  {item}
                </span>
              ))}
            </div>
            <span className="font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
              {category.formats.join(' · ')}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
