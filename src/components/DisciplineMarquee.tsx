import { Fragment, useEffect, useRef } from 'react'
import { useSmoothScroll } from '../context/SmoothScrollContext.tsx'

const MARQUEE_ITEMS = [
  'BRAND IDENTITY 品牌识别',
  'SKINCARE & BEAUTY 美妆护肤',
  'SPATIAL DISPLAY 空间展陈',
  'E-COMMERCE 电商视觉',
  'INTERIOR 室内设计',
  '3D VISUALIZATION 商业渲染',
] as const

function MarqueeStar() {
  return (
    <svg className="mq-star" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z"
        fill="currentColor"
      />
    </svg>
  )
}

function MarqueeGroup({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="marquee-group" aria-hidden={hidden || undefined}>
      {MARQUEE_ITEMS.map((label) => (
        <Fragment key={label}>
          <span className="mq-item">{label}</span>
          <MarqueeStar />
        </Fragment>
      ))}
    </div>
  )
}

export function DisciplineMarquee() {
  const { onAfterTick, velocityRef } = useSmoothScroll()
  const row1Ref = useRef<HTMLDivElement>(null)
  const row2Ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let skew = 0
    const off = onAfterTick((_time, deltaMs) => {
      const dt60 = Math.min(Math.max(deltaMs, 1) / 16.667, 4)
      const target = Math.max(-8, Math.min(8, (velocityRef.current || 0) * 0.4))
      const alpha = 1 - Math.pow(1 - 0.16, dt60)
      skew += (target - skew) * alpha
      if (Math.abs(skew) < 0.01 && Math.abs(target) < 0.01) {
        skew = 0
      }
      const val = `${skew.toFixed(2)}deg`
      row1Ref.current?.style.setProperty('--skew', val)
      row2Ref.current?.style.setProperty('--skew', val)
    })

    return () => off()
  }, [onAfterTick, velocityRef])

  return (
    <section className="discipline-marquee" aria-label="业务关键词">
      <div ref={row1Ref} className="marquee-row">
        <div className="marquee-track">
          <MarqueeGroup />
          <MarqueeGroup hidden />
        </div>
      </div>

      <div ref={row2Ref} className="marquee-row is-reverse is-outline">
        <div className="marquee-track">
          <MarqueeGroup />
          <MarqueeGroup hidden />
        </div>
      </div>
    </section>
  )
}
