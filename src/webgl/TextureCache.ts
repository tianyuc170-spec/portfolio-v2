import * as THREE from 'three'

interface CacheEntry {
  texture: THREE.Texture | null
  loading: boolean
  callbacks: Array<(tex: THREE.Texture) => void>
}

export class TextureCache {
  private entries = new Map<string, CacheEntry>()
  private maxAnisotropy: number
  private disposed = false

  constructor(maxAnisotropy: number) {
    this.maxAnisotropy = Math.min(4, Math.max(1, maxAnisotropy))
  }

  load(url: string, onLoad?: (tex: THREE.Texture) => void): THREE.Texture | null {
    if (this.disposed) return null

    const existing = this.entries.get(url)
    if (existing) {
      if (existing.texture) {
        onLoad?.(existing.texture)
        return existing.texture
      }
      if (onLoad) {
        existing.callbacks.push(onLoad)
      }
      return null
    }

    const entry: CacheEntry = {
      texture: null,
      loading: true,
      callbacks: onLoad ? [onLoad] : [],
    }
    this.entries.set(url, entry)

    const img = new Image()
    img.decoding = 'async'
    img.crossOrigin = 'anonymous'

    img.onload = () => {
      if (this.disposed) return
      const tex = new THREE.Texture(img)
      tex.colorSpace = THREE.SRGBColorSpace
      tex.minFilter = THREE.LinearMipmapLinearFilter
      tex.magFilter = THREE.LinearFilter
      tex.wrapS = THREE.ClampToEdgeWrapping
      tex.wrapT = THREE.ClampToEdgeWrapping
      tex.anisotropy = this.maxAnisotropy
      tex.generateMipmaps = true
      tex.needsUpdate = true

      entry.texture = tex
      entry.loading = false

      const cbs = entry.callbacks.splice(0, entry.callbacks.length)
      for (const cb of cbs) {
        cb(tex)
      }
    }

    img.onerror = () => {
      entry.loading = false
      entry.callbacks.length = 0
    }

    img.src = url
    return null
  }

  dispose(): void {
    this.disposed = true
    for (const entry of this.entries.values()) {
      entry.callbacks.length = 0
      if (entry.texture) {
        entry.texture.dispose()
        entry.texture = null
      }
    }
    this.entries.clear()
  }
}
