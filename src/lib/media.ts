/**
 * Resolve public media URL with Vite's BASE_URL so both root and subpath deployments work.
 */
export function getMediaUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/'
  const prefix = base.endsWith('/') ? base : `${base}/`
  return `${prefix}${relativePath.replace(/^\/+/, '')}`
}
