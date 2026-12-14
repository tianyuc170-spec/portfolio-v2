import {
  getCategory,
  getWorksByCategory,
  works,
  type CategoryId,
  type Work,
} from '../data/works.ts'

export interface HeroGalleryItem {
  work: Work
  categoryCode: string
  categoryTitleZh: string
  categoryTitleEn: string
  indexInCategory: number
}

export interface HeroBridgeSnapshot {
  focusedIndex: number
  hoveredIndex: number | null
  webglActive: boolean
}

const FEATURED_HERO_IDS: string[] = [
  'brand-corporate-vi-system',
  'solene-paris-serum-kv',
  'culture-party-building-3d',
  'ecom-provocativo-abyss-stand',
  'interior-minimalist-living-3d',
  'maison-eclat-jewelry-kv',
  'ecom-vetiver-water',
]

function buildHeroItems(): HeroGalleryItem[] {
  const workById = new Map(works.map((w) => [w.id, w]))
  const selected: Work[] = []
  const seen = new Set<string>()

  for (const id of FEATURED_HERO_IDS) {
    const w = workById.get(id)
    if (w && !seen.has(w.id)) {
      selected.push(w)
      seen.add(w.id)
    }
  }

  for (const w of works) {
    if (selected.length >= 7) break
    if (!seen.has(w.id)) {
      selected.push(w)
      seen.add(w.id)
    }
  }

  const indexMapByCat = new Map<CategoryId, Map<string, number>>()
  for (const w of selected) {
    if (!indexMapByCat.has(w.categoryId)) {
      const catWorks = getWorksByCategory(w.categoryId)
      indexMapByCat.set(
        w.categoryId,
        new Map(catWorks.map((cw, idx) => [cw.id, idx])),
      )
    }
  }

  return selected.map((work) => {
    const cat = getCategory(work.categoryId)
    const idx = indexMapByCat.get(work.categoryId)?.get(work.id) ?? 0
    return {
      work,
      categoryCode: cat.code,
      categoryTitleZh: cat.titleZh,
      categoryTitleEn: cat.titleEn,
      indexInCategory: idx,
    }
  })
}

export const HERO_ITEMS: HeroGalleryItem[] = buildHeroItems()

class HeroBridge {
  private snapshot: HeroBridgeSnapshot = {
    focusedIndex: 0,
    hoveredIndex: null,
    webglActive: false,
  }

  private listeners = new Set<() => void>()

  dragDeltaRad = 0
  isDragging = false
  targetOffsetRad = 0

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getSnapshot = (): HeroBridgeSnapshot => {
    return this.snapshot
  }

  private emit(): void {
    this.listeners.forEach((fn) => fn())
  }

  setWebglActive(active: boolean): void {
    if (this.snapshot.webglActive === active) return
    this.snapshot = {
      ...this.snapshot,
      webglActive: active,
      hoveredIndex: active ? this.snapshot.hoveredIndex : null,
    }
    this.emit()
  }

  setInteractionState(focusedIndex: number, hoveredIndex: number | null): void {
    if (
      this.snapshot.focusedIndex === focusedIndex &&
      this.snapshot.hoveredIndex === hoveredIndex
    ) {
      return
    }
    this.snapshot = {
      ...this.snapshot,
      focusedIndex,
      hoveredIndex,
    }
    this.emit()
  }

  addDragDelta(rad: number): void {
    this.dragDeltaRad += rad
  }

  setDragging(dragging: boolean): void {
    this.isDragging = dragging
  }

  stepBy(dir: -1 | 1): void {
    const count = Math.max(1, HERO_ITEMS.length)
    const step = (Math.PI * 2) / count
    this.targetOffsetRad += dir * step
  }
}

export const heroBridge = new HeroBridge()
