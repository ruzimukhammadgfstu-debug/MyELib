export type BookDimensions = {
  width: number
  height: number
}

export type BookSizeCategory = 'small' | 'medium' | 'large' | 'extra-large'

const MIN_PAGES = 20
const MAX_PAGES = 2000
const DEFAULT_PAGES = 300
const MIN_VALID_PAGES = 1
const ONE = 1
const WIDTH_BASE_PX = 22
const WIDTH_PER_SQRT_PAGE = 1.9
const MIN_WIDTH_PX = 24
const MAX_WIDTH_PX = 76
const HASH_OFFSET_BASIS = 2166136261
const HASH_PRIME = 16777619
const FIRST_INDEX = 0
const UINT32_SHIFT = 0
const LOW_BAND_PAGE_LIMIT = 150
const MID_BAND_PAGE_LIMIT = 400
const HIGH_BAND_PAGE_LIMIT = 700
const TOP_BAND_PAGE_LIMIT = MAX_PAGES + ONE
const LOW_BAND_MIN_HEIGHT = 165
const LOW_BAND_MAX_HEIGHT = 185
const MID_BAND_MIN_HEIGHT = 180
const MID_BAND_MAX_HEIGHT = 205
const HIGH_BAND_MIN_HEIGHT = 195
const HIGH_BAND_MAX_HEIGHT = 220
const TOP_BAND_MIN_HEIGHT = 210
const TOP_BAND_MAX_HEIGHT = 235
const HEIGHT_BANDS: Array<{ maxPages: number; minHeight: number; maxHeight: number }> = [
  {
    maxPages: LOW_BAND_PAGE_LIMIT,
    minHeight: LOW_BAND_MIN_HEIGHT,
    maxHeight: LOW_BAND_MAX_HEIGHT,
  },
  {
    maxPages: MID_BAND_PAGE_LIMIT,
    minHeight: MID_BAND_MIN_HEIGHT,
    maxHeight: MID_BAND_MAX_HEIGHT,
  },
  {
    maxPages: HIGH_BAND_PAGE_LIMIT,
    minHeight: HIGH_BAND_MIN_HEIGHT,
    maxHeight: HIGH_BAND_MAX_HEIGHT,
  },
  {
    maxPages: TOP_BAND_PAGE_LIMIT,
    minHeight: TOP_BAND_MIN_HEIGHT,
    maxHeight: TOP_BAND_MAX_HEIGHT,
  },
]
const SMALL_SIZE_MAX_PAGES = LOW_BAND_PAGE_LIMIT
const MEDIUM_SIZE_MAX_PAGES = MID_BAND_PAGE_LIMIT
const LARGE_SIZE_MAX_PAGES = HIGH_BAND_PAGE_LIMIT
const SIZE_PRESET_PAGES: Record<BookSizeCategory, number> = {
  small: 100,
  medium: 275,
  large: 550,
  'extra-large': 1000,
}

function hashSeed(seed: string): number {
  let hash = HASH_OFFSET_BASIS
  for (let index = FIRST_INDEX; index < seed.length; index += ONE) {
    hash = Math.imul(hash ^ seed.charCodeAt(index), HASH_PRIME)
  }
  return hash >>> UINT32_SHIFT
}

function normalizePages(pages: number): number {
  const validPages =
    Number.isFinite(pages) && pages >= MIN_VALID_PAGES ? pages : DEFAULT_PAGES
  return Math.min(MAX_PAGES, Math.max(MIN_PAGES, validPages))
}

export function getBookSizeCategory(pages: number): BookSizeCategory {
  const normalizedPages = normalizePages(pages)
  if (normalizedPages < SMALL_SIZE_MAX_PAGES) return 'small'
  if (normalizedPages < MEDIUM_SIZE_MAX_PAGES) return 'medium'
  if (normalizedPages < LARGE_SIZE_MAX_PAGES) return 'large'
  return 'extra-large'
}

export function estimateBookDimensions(
  pages: number,
  seed: string = '',
): BookDimensions {
  const normalizedPages = normalizePages(pages)
  const width = Math.min(
    MAX_WIDTH_PX,
    Math.max(
      MIN_WIDTH_PX,
      WIDTH_BASE_PX + Math.sqrt(normalizedPages) * WIDTH_PER_SQRT_PAGE,
    ),
  )
  const heightBand =
    HEIGHT_BANDS.find((band) => normalizedPages < band.maxPages) ??
    HEIGHT_BANDS[HEIGHT_BANDS.length - ONE]
  const heightRange = heightBand.maxHeight - heightBand.minHeight + ONE
  const height = heightBand.minHeight + (hashSeed(seed) % heightRange)

  return {
    width: Math.round(width),
    height: Math.round(height),
  }
}

export function estimateBookDimensionsForCategory(
  category: BookSizeCategory,
  seed: string = '',
): BookDimensions {
  return estimateBookDimensions(SIZE_PRESET_PAGES[category], seed)
}
