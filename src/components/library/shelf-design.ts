export type ShelfOrnamentKind =
  | 'plant'
  | 'hourglass'
  | 'globe'
  | 'candle'
  | 'book-stack'

export type ShelfTheme =
  | 'oak'
  | 'walnut'
  | 'emerald'
  | 'parchment'

export type ShelfSlot = 'left' | 'middle' | 'right'

export interface ShelfCustomization {
  theme: ShelfTheme
  ornaments: Record<ShelfSlot, ShelfOrnamentKind | null>
}

export const shelfThemes: Array<{
  id: ShelfTheme
  name: string
  description: string
}> = [
  { id: 'oak', name: 'Klassik iliq eman', description: 'Tabiiy yog‘och tolalari' },
  { id: 'walnut', name: 'To‘q yong‘oq va jez', description: 'Chuqur rang, nozik metal' },
  { id: 'emerald', name: 'Zumrad va oltin', description: 'Qirollik kutubxonasi' },
  { id: 'parchment', name: 'Minimal pergament', description: 'Sokin, och ranglar' },
]

export const shelfOrnaments: Array<{
  id: ShelfOrnamentKind
  name: string
}> = [
  { id: 'plant', name: 'Sopol gultuvak' },
  { id: 'hourglass', name: 'Jez qumsoat' },
  { id: 'globe', name: 'Vintage globus' },
  { id: 'candle', name: 'Sham chirog‘i' },
  { id: 'book-stack', name: 'Mini kitoblar' },
]

export const shelfSlots: Array<{ id: ShelfSlot; name: string }> = [
  { id: 'left', name: 'Chapdagi bo‘sh joy' },
  { id: 'middle', name: 'O‘rtadagi bo‘sh joy' },
  { id: 'right', name: 'O‘ngdagi bo‘sh joy' },
]

export const defaultShelfCustomization: ShelfCustomization = {
  theme: 'oak',
  ornaments: { left: null, middle: null, right: null },
}
