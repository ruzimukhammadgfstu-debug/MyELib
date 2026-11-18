export type BookStatus = 'unread' | 'reading' | 'read'

export type BookCoverTone = 'forest' | 'walnut' | 'midnight' | 'sage' | 'wine'

export type ReaderTheme = 'light' | 'dark'
export type BookAttachmentType = 'pdf' | 'epub'

export interface Book {
  id: string
  title: string
  author: string
  totalPages: number
  currentPage: number
  status: BookStatus
  favorite: boolean
  description: string
  isbn: string
  coverUrl: string
  coverPath: string
  coverTone: BookCoverTone
  shelfIds: string[]
  attachmentUrl: string
  attachmentPath: string
  attachmentName: string
  attachmentType: BookAttachmentType | ''
  readerBookmark: string
  readerFontSize: number
  readerTheme: ReaderTheme
  createdAt: number
  updatedAt: number
}

export interface Shelf {
  id: string
  name: string
  plaque: string
  createdAt: number
}

export interface ReadingSession {
  id: string
  bookId: string
  date: number
  minutes: number
  pagesRead: number
  note: string
}

export interface BookQuote {
  id: string
  bookId: string
  text: string
  note: string
  favorite: boolean
  createdAt: number
}

export interface ReaderProfile {
  displayName: string
  email: string
  dailyGoalMinutes: number
  bio: string
}

export type NewBook = Omit<
  Book,
  | 'id'
  | 'createdAt'
  | 'updatedAt'
  | 'coverUrl'
  | 'coverPath'
  | 'attachmentUrl'
  | 'attachmentPath'
  | 'attachmentName'
  | 'attachmentType'
  | 'readerBookmark'
  | 'readerFontSize'
  | 'readerTheme'
> &
  Partial<
    Pick<
      Book,
      | 'id'
      | 'createdAt'
      | 'updatedAt'
      | 'coverUrl'
      | 'coverPath'
      | 'attachmentUrl'
      | 'attachmentPath'
      | 'attachmentName'
      | 'attachmentType'
      | 'readerBookmark'
      | 'readerFontSize'
      | 'readerTheme'
    >
  >
