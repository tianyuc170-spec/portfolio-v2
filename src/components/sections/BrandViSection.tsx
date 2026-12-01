import { useRef } from 'react'
import { MOTION_CONFIG } from '../../config/motion.ts'
import { useLightbox } from '../../context/LightboxContext.tsx'
import { getCategory, getWorksByCategory } from '../../data/works.ts'
import { gsap, useGSAP } from '../../lib/gsap.ts'
import { SectionHeader } from '../ui/SectionHeader.tsx'
import { WorkMedia } from '../ui/WorkMedia.tsx'

export function BrandViSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const counterRef = useRef<HTMLSpanElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const { open } = useLightbox()

  const category = getCategory('brand')
  const items = getWorksByCategory('brand')

  useGSAP(
    () => {
      const pin = pinRef.current
      const track = trackRef.current
      const counter = counterRef.current
      const bar = barRef.current
      if (!pin || !track) return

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

          if (!isDesktop || reduceMotion) return

          const getDistance = () =>
            Math.max(0, track.scrollWidth - window.innerWidth)

          const tween = gsap.to(track, {
            x: () => -getDistance(),
            ease: 'none',
            scrollTrigger: {
              trigger: pin,
              start: 'top top',
              end: () => `+=${getDistance()}`,
              pin: true,
              scrub: MOTION_CONFIG.scrollTrigger.pinScrub,
              invalidateOnRefresh: true,
              anticipatePin: 1,
              onUpdate: (self) => {
                if (counter) {
                  const current = Math.min(
                    items.length,
                    Math.floor(self.progress * items.length) + 1,
                  )
                  counter.textContent = String(current).padStart(2, '0')
                }
                if (bar) {
                  bar.style.transform = `scaleX(${self.progress})`
                }
              },
            },
          })

          const captions = track.querySelectorAll('.brand-caption')
          captions.forEach((cap) => {
            gsap.from(cap, {
              y: 18,
              opacity: 0,
              duration: 0.65,
              ease: MOTION_CONFIG.ease.soft,
              scrollTrigger: {
                trigger: cap,
                containerAnimation: tween,
                start: 'left 88%',
                once: true,
              },
            })
          })
        },
      )
    },
    { scope: sectionRef },
  )

  return (
    <section id="brand" ref={sectionRef} className="relative bg-transparent">
      <SectionHeader category={category} />

      <div ref={pinRef} className="relative md:h-[100svh] md:overflow-hidden">
        <div
          ref={trackRef}
          className="flex gap-6 px-[4vw] max-md:snap-x max-md:snap-mandatory max-md:overflow-x-auto max-md:pb-10 md:h-full md:items-center md:gap-[4vw] md:px-[6vw] motion-reduce:overflow-x-auto"
        >
          {items.map((work, index) => (
            <button
              key={work.id}
              type="button"
              data-cursor="view"
              onClick={() => open('brand', index)}
              className="group relative block shrink-0 snap-start text-left hover:z-20 max-md:w-[82vw]"
            >
              <WorkMedia
                work={work}
                webgl
                className="work-hover-float w-full md:h-[58vh] md:w-auto"
              />
              <span className="brand-caption mt-4 block w-0 min-w-full">
                <span className="flex items-baseline justify-between gap-4 border-t border-line/70 pt-3">
                  <span className="font-mono text-[11px] tracking-[0.16em] text-accent">
                    01.{String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="font-mono text-[11px] text-muted">
                    {work.year}
                  </span>
                </span>
                <span className="mt-1.5 block truncate text-sm font-medium text-fg md:text-base">
                  {work.title}
                </span>
                <span className="mt-0.5 block truncate font-mono text-[11px] text-muted">
                  {work.subtitle}
                </span>
              </span>
            </button>
          ))}
          <div
            className="hidden shrink-0 md:block md:w-[10vw]"
            aria-hidden="true"
          />
        </div>

        {/* Desktop Pin Progress Counter */}
        <div className="pointer-events-none absolute bottom-8 left-[6vw] hidden items-center gap-4 md:flex">
          <div className="font-mono text-xs tracking-[0.18em] text-fg">
            <span ref={counterRef} className="text-accent">
              01
            </span>
            <span className="mx-1.5 text-muted">/</span>
            <span className="text-muted">
              {String(items.length).padStart(2, '0')}
            </span>
          </div>
          <div className="relative h-[1px] w-[120px] overflow-hidden bg-line">
            <span
              ref={barRef}
              className="block h-full w-full origin-left scale-x-0 bg-accent"
            />
          </div>
          <span className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
            SCROLL TO EXPLORE
          </span>
        </div>
      </div>
    </section>
  )
}
