import { useEffect, useRef, useState } from 'react'
import { MOTION_CONFIG } from '../config/motion.ts'
import { useSmoothScroll } from '../context/SmoothScrollContext.tsx'
import { SITE } from '../data/site.ts'
import { categories, type CategoryId } from '../data/works.ts'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap.ts'

export function Header() {
  const headerRef = useRef<HTMLElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const copyTimerRef = useRef<number | undefined>(undefined)
  const [activeId, setActiveId] = useState<CategoryId | null>(null)
  const [pastHero, setPastHero] = useState(false)
  const [copied, setCopied] = useState(false)
  const { scrollTo } = useSmoothScroll()

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const handleCopyWechat = async () => {
    try {
      await navigator.clipboard.writeText(SITE.wechat)
      setCopied(true)
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false)
      }, 1600)
    } catch {
      // Clipboard API unavailable in non-secure context; ignore silently
    }
  }

  useGSAP(
    () => {
      const header = headerRef.current
      const bar = progressBarRef.current
      if (!header || !bar) return

      const setScaleX = gsap.quickSetter(bar, 'scaleX')

      ScrollTrigger.create({
        start: 0,
        end: 'max',
        refreshPriority: -1,
        onUpdate: (self) => setScaleX(self.progress),
      })

      for (const cat of categories) {
        ScrollTrigger.create({
          trigger: `#${cat.id}`,
          start: 'top 50%',
          end: 'bottom 50%',
          refreshPriority: -1,
          onToggle: (self) => {
            if (self.isActive) setActiveId(cat.id)
          },
        })
      }

      ScrollTrigger.create({
        trigger: '#top',
        start: 'top 50%',
        end: 'bottom 50%',
        refreshPriority: -1,
        onToggle: (self) => {
          if (self.isActive) setActiveId(null)
        },
      })

      ScrollTrigger.create({
        trigger: '#top',
        start: 'bottom 18%',
        end: 'max',
        refreshPriority: -1,
        onToggle: (self) => {
          setPastHero(self.isActive)
        },
      })

      ScrollTrigger.create({
        trigger: '#about',
        start: 'top 50%',
        end: 'bottom 50%',
        refreshPriority: -1,
        onToggle: (self) => {
          if (self.isActive) setActiveId(null)
        },
      })

      const mm = gsap.matchMedia()
      mm.add(
        {
          reduceMotion: MOTION_CONFIG.media.reduceMotion,
        },
        (ctx) => {
          const { reduceMotion } = ctx.conditions as { reduceMotion: boolean }
          if (reduceMotion) return

          gsap.from(header, {
            yPercent: -100,
            opacity: 0,
            delay: 0.9,
            duration: MOTION_CONFIG.duration.fade,
            ease: MOTION_CONFIG.ease.reveal,
          })
        },
      )
    },
    { scope: headerRef },
  )

  return (
    <header
      ref={headerRef}
      className="fixed inset-x-0 top-0 z-40 bg-gradient-to-b from-canvas/85 via-canvas/50 to-transparent"
    >
      <div
        ref={progressBarRef}
        className="h-[1px] w-full origin-left scale-x-0 bg-accent"
        aria-hidden="true"
      />

      <div className="flex items-center justify-between gap-4 px-[4vw] py-4">
        <button
          type="button"
          data-cursor="link"
          onClick={() => scrollTo(0)}
          className="font-display text-xl leading-none font-bold tracking-[0.12em] text-fg uppercase transition-colors hover:text-accent md:text-[26px]"
        >
          TIANYUC<span className="text-accent">®</span>
        </button>

        <div className="flex items-center gap-4 md:gap-6">
          <nav
            aria-label="作品分类导航"
            className="flex items-center gap-3 md:gap-5"
          >
            {categories.map((cat) => {
              const isActive = activeId === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  data-cursor="link"
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => scrollTo(`#${cat.id}`)}
                  className={`group flex items-center gap-1.5 py-1 text-xs transition-colors md:text-[13px] ${
                    isActive ? 'text-fg' : 'text-muted hover:text-fg'
                  }`}
                >
                  <span
                    className={`h-1 w-1 rounded-full transition-opacity ${
                      isActive
                        ? 'bg-accent opacity-100'
                        : 'bg-fg/40 opacity-0 group-hover:opacity-60'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs tracking-[0.12em]">
                    {cat.code}
                  </span>
                  <span className="hidden tracking-wide md:inline">
                    {cat.navLabel}
                  </span>
                </button>
              )
            })}
          </nav>

          {pastHero && (
            <button
              type="button"
              data-cursor="link"
              onClick={handleCopyWechat}
              className="hidden items-center gap-2 bg-accent px-3 py-1.5 font-mono text-xs font-semibold tracking-wide text-white shadow-sm transition-colors hover:bg-fg lg:inline-flex"
            >
              <span>{copied ? '已复制微信号 ✓' : `微信 · ${SITE.wechat}`}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
