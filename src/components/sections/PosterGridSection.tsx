import { useRef, type CSSProperties } from 'react'
import { MOTION_CONFIG } from '../../config/motion.ts'
import { useLightbox } from '../../context/LightboxContext.tsx'
import { getCategory, getWorksByCategory, type Work } from '../../data/works.ts'
import { gsap, useGSAP } from '../../lib/gsap.ts'
import { SectionHeader } from '../ui/SectionHeader.tsx'
import { WorkMedia } from '../ui/WorkMedia.tsx'

const POSTER_ROWS: string[][] = [
  ['muse-skin-lab', 'luna-nail-galaxy', 'luna-nail-glassy'],
]

export function PosterGridSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const { open } = useLightbox()

  const category = getCategory('poster')
  const items = getWorksByCategory('poster')

  const workById = new Map(items.map((w) => [w.id, w]))
  const indexById = new Map(items.map((w, idx) => [w.id, idx]))
  const usedIds = new Set<string>()

  const rows: Work[][] = POSTER_ROWS.map((rowIds) => {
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
          isDesktop: MOTION_CONFIG.media.desktop,
          reduceMotion: MOTION_CONFIG.media.reduceMotion,
        },
        (ctx) => {
          const { isDesktop, reduceMotion } = ctx.conditions as {
            isDesktop: boolean
            reduceMotion: boolean
          }

          if (reduceMotion) return

          const rowEls = root.querySelectorAll<HTMLElement>('.poster-row')
          rowEls.forEach((row) => {
            const cards = row.querySelectorAll('.poster-card')
            if (cards.length === 0) return

            gsap.from(cards, {
              y: 50,
              opacity: 0,
              stagger: MOTION_CONFIG.stagger.cards,
              duration: MOTION_CONFIG.duration.reveal,
              ease: MOTION_CONFIG.ease.reveal,
              scrollTrigger: {
                trigger: row,
                start: MOTION_CONFIG.scrollTrigger.revealStart,
                once: true,
              },
            })
          })

          if (isDesktop) {
            const imgs = root.querySelectorAll<HTMLImageElement>(
              '.poster-card img',
            )
            const amp = MOTION_CONFIG.parallax.posterInner
            const scale = MOTION_CONFIG.parallax.posterInnerScale

            imgs.forEach((img) => {
              const trigger = img.closest('.poster-card')
              if (!trigger) return

              gsap.fromTo(
                img,
                { yPercent: -amp, scale },
                {
                  yPercent: amp,
                  scale,
                  ease: 'none',
                  scrollTrigger: {
                    trigger,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: MOTION_CONFIG.scrollTrigger.parallaxScrub,
                  },
                },
              )
            })
          }
        },
      )
    },
    { scope: sectionRef },
  )

  return (
    <section id="poster" ref={sectionRef} className="relative bg-transparent">
      <SectionHeader category={category} />

      <div className="flex flex-col gap-10 px-[4vw] pb-[20vh] md:gap-[3vw]">
        {rows.map((row, rowIndex) => (
          <div
            key={`row-${rowIndex}`}
            className="poster-row flex flex-col gap-10 md:flex-row md:items-start md:gap-[1.5vw]"
          >
            {row.map((work) => {
              const index = indexById.get(work.id) ?? 0
              return (
                <div
                  key={work.id}
                  className="poster-item relative z-0 min-w-0 hover:z-20 md:[flex:var(--r)_1_0%]"
                  style={{ '--r': work.aspectRatio } as CSSProperties}
                >
                  <button
                    type="button"
                    data-cursor="view"
                    onClick={() => open('poster', index)}
                    className="poster-card group block w-full text-left"
                  >
                    <WorkMedia
                      work={work}
                      webgl
                      className="work-hover-float"
                    />
                    <span className="mt-3 block border-t border-line/60 pt-3">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="font-mono text-[11px] tracking-[0.16em] text-accent">
                          02.{String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="font-mono text-[11px] text-muted">
                          {work.client} · {work.year}
                        </span>
                      </span>
                      <span className="mt-1.5 line-clamp-2 block text-sm font-medium text-fg transition-colors group-hover:text-accent md:text-base">
                        {work.title}
                      </span>
                    </span>
                  </button>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </section>
  )
}
