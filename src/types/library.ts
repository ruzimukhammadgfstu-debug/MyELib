export type BookStatus = 'unread' | 'reading' | 'read'

export type BookCoverTone = 'forest' | 'walnut' | 'midnight' | 'sage' | 'wine'

export type ReaderTheme = 'light' | 'dark'
export type BookAttachmentType = 'pdf' | 'epub'

export interface Book {
  id: string
  title: string
  author: string
  pages?: number
  totalPages: number
  spineWidth?: number
  spineHeight?: number
  dimensionsOverridden?: boolean
  currentPage: number
  status: BookStatus
  favorite: boolean
  description: string
  isbn: string
  coverUrl: string
  coverPath: string
  frontCoverUrl?: string
  frontCoverPath?: string
  spineCoverUrl?: string
  spineCoverPath?: string
  backCoverUrl?: string
  backCoverPath?: string
  publisher?: string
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
  bookTitle?: string
  bookAuthor?: string
  text: string
  tags: string[]
  note: string
  favorite: boolean
  createdAt: number
  visibility?: 'private' | 'public'
  pageNumber?: number
  presentation?: 'card' | 'journal'
  ownerId?: string
  ownerName?: string
  likeCount?: number
  likedByMe?: boolean
}

export interface PublicQuoteComment {
  id: string
  quoteId: string
  authorId: string
  authorName: string
  text: string
  parentId?: string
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
