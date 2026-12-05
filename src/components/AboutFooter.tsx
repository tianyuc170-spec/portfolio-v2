import { useEffect, useRef, useState } from 'react'
import { MOTION_CONFIG } from '../config/motion.ts'
import { useSmoothScroll } from '../context/SmoothScrollContext.tsx'
import { SITE } from '../data/site.ts'
import { categories } from '../data/works.ts'
import { gsap, useGSAP } from '../lib/gsap.ts'

export function AboutFooter() {
  const footerRef = useRef<HTMLElement>(null)
  const copyTimerRef = useRef<number | undefined>(undefined)
  const [copied, setCopied] = useState(false)
  const { scrollTo } = useSmoothScroll()

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== undefined) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  useGSAP(
    () => {
      const root = footerRef.current
      if (!root) return

      const mm = gsap.matchMedia()
      mm.add(
        {
          reduceMotion: MOTION_CONFIG.media.reduceMotion,
        },
        (ctx) => {
          const { reduceMotion } = ctx.conditions as { reduceMotion: boolean }
          if (reduceMotion) return

          const rows = root.querySelectorAll('[data-about-reveal]')
          if (rows.length > 0) {
            gsap.from(rows, {
              y: 28,
              opacity: 0,
              stagger: 0.06,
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
    { scope: footerRef },
  )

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

  return (
    <footer
      id="about"
      ref={footerRef}
      className="relative border-t border-line bg-transparent px-[4vw] pt-[16vh] pb-10"
    >
      {/* Heading & Bio */}
      <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
        <div className="md:col-span-5" data-about-reveal>
          <p className="font-mono text-[11px] tracking-[0.18em] text-accent uppercase">
            06 / PORTFOLIO &amp; CONTACT
          </p>
          <h2 className="mt-4 font-display text-[clamp(3.25rem,8vw,7rem)] leading-[0.88] font-semibold tracking-[-0.04em] text-fg uppercase">
            ABOUT
            <span className="mt-2 block text-[clamp(1.5rem,3vw,2.75rem)] font-medium tracking-normal text-fg/85">
              关于作品集
            </span>
          </h2>
        </div>

        <div className="space-y-5 md:col-span-7" data-about-reveal>
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-fg">
            <span>{SITE.designer}</span>
            <span className="text-muted">·</span>
            <span className="text-muted">{SITE.designerEn}</span>
            <span className="text-muted">·</span>
            <span className="inline-flex items-center gap-2 text-fg/90">
              <span
                className="animate-pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-accent"
                aria-hidden="true"
              />
              {SITE.status}
            </span>
          </div>

          <div className="space-y-3 text-sm leading-relaxed text-fg/85 md:text-base">
            {SITE.bio.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <p className="font-mono text-xs leading-relaxed text-muted">
            {SITE.bioEn}
          </p>

          <p className="border-t border-line/60 pt-4 font-mono text-xs text-muted">
            {SITE.location} ｜ {SITE.services}
          </p>
        </div>
      </div>

      {/* Core Capabilities Matrix */}
      <div className="mt-20" data-about-reveal>
        <div className="flex items-baseline justify-between border-b border-line pb-3">
          <h3 className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
            CAPABILITIES MATRIX / 核心能力矩阵
          </h3>
          <span className="font-mono text-[11px] text-muted">
            01 — 05 DISCIPLINES
          </span>
        </div>

        <div className="divide-y divide-line border-b border-line">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              data-cursor="link"
              onClick={() => scrollTo(`#${cat.id}`)}
              className="group grid w-full grid-cols-1 gap-3 py-5 text-left transition-colors hover:bg-surface/60 md:grid-cols-12 md:items-center md:px-3"
            >
              <span className="font-mono text-xs text-accent md:col-span-1">
                {cat.code}
              </span>
              <span className="text-sm font-medium text-fg transition-colors group-hover:text-accent md:col-span-3 md:text-base">
                {cat.titleZh}
              </span>
              <span className="font-mono text-[11px] tracking-[0.12em] text-muted uppercase md:col-span-3">
                {cat.titleEn}
              </span>
              <span className="text-xs text-fg/80 md:col-span-3">
                {cat.deliverables.join(' / ')}
              </span>
              <span className="font-mono text-[11px] text-muted md:col-span-2 md:text-right">
                {cat.formats.join(' · ')}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Contact Block */}
      <div
        className="mt-20 grid grid-cols-1 gap-8 border-b border-line pb-14 md:grid-cols-12 md:items-end"
        data-about-reveal
      >
        <div className="md:col-span-6">
          <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
            WECHAT / 微信联系
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <span className="font-mono text-[clamp(1.5rem,3.5vw,2.75rem)] font-medium tracking-[-0.02em] text-fg">
              {SITE.wechat}
            </span>
            <button
              type="button"
              data-cursor="link"
              onClick={handleCopyWechat}
              className="border border-line px-3.5 py-1.5 font-mono text-[11px] tracking-[0.16em] text-fg uppercase transition-colors hover:border-accent hover:bg-accent hover:text-white"
            >
              {copied ? '已复制 COPIED ✓' : '复制微信号 COPY'}
            </button>
          </div>
        </div>

        <div className="space-y-2 md:col-span-6 md:text-right">
          <p className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
            ARCHIVE / 作品集收录范围
          </p>
          <p className="font-mono text-base text-fg/85 md:text-lg">
            {SITE.status} · {SITE.location}
          </p>
          <p className="text-xs text-muted">{SITE.services}</p>
        </div>
      </div>

      {/* Bottom Legal & Back to Top */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
        <span>
          © 2026 {SITE.brand} · {SITE.designer}
        </span>
        <button
          type="button"
          data-cursor="link"
          onClick={() => scrollTo(0)}
          className="text-fg/85 transition-colors hover:text-accent"
        >
          BACK TO TOP ↑
        </button>
      </div>
    </footer>
  )
}
