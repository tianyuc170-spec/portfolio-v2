import type { Work } from '../../data/works.ts'

interface WorkMediaProps {
  work: Work
  webgl?: boolean
  ratio?: boolean
  eager?: boolean
  fit?: 'cover' | 'contain'
  className?: string
  imgClassName?: string
}

export function WorkMedia({
  work,
  webgl = false,
  ratio = true,
  eager = false,
  fit = 'cover',
  className = '',
  imgClassName = '',
}: WorkMediaProps) {
  const fitClass = fit === 'contain' ? 'object-contain' : 'object-cover'

  return (
    <span
      className={`relative block overflow-hidden bg-surface ${className}`}
      style={ratio ? { aspectRatio: work.aspectRatio } : undefined}
    >
      <img
        src={work.src}
        alt={work.alt}
        width={work.width}
        height={work.height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className={`absolute inset-0 h-full w-full ${fitClass} ${imgClassName}`}
        {...(webgl
          ? { 'data-webgl-media': '', 'data-webgl-id': work.id }
          : {})}
      />
    </span>
  )
}
