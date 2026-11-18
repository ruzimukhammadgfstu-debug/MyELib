import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, BookOpenText, FilePlus2, ImagePlus, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import BookCover from '../components/dashboard/BookCover'
import { Badge, Button, EmptyState, Input, Select } from '../components/ui'
import { useLibrary } from '../contexts/library-context'
import type { Book, BookCoverTone, BookStatus } from '../types/library'

const coverTones: BookCoverTone[] = ['forest', 'walnut', 'midnight', 'sage', 'wine']

interface BookEditorProps {
  initialBook?: Book
}

function BookEditor({ initialBook }: BookEditorProps) {
  const { saveBook, shelves } = useLibrary()
  const navigate = useNavigate()
  const [title, setTitle] = useState(initialBook?.title ?? '')
  const [author, setAuthor] = useState(initialBook?.author ?? '')
  const [totalPages, setTotalPages] = useState(String(initialBook?.totalPages ?? ''))
  const [currentPage, setCurrentPage] = useState(String(initialBook?.currentPage ?? 0))
  const [status, setStatus] = useState<BookStatus>(initialBook?.status ?? 'unread')
  const [description, setDescription] = useState(initialBook?.description ?? '')
  const [isbn, setIsbn] = useState(initialBook?.isbn ?? '')
  const [coverTone, setCoverTone] = useState<BookCoverTone>(
    initialBook?.coverTone ?? 'forest',
  )
  const [favorite, setFavorite] = useState(initialBook?.favorite ?? false)
  const [shelfIds, setShelfIds] = useState<string[]>(initialBook?.shelfIds ?? [])
  const [cover, setCover] = useState<File>()
  const [coverPreview, setCoverPreview] = useState('')
  const [attachment, setAttachment] = useState<File>()
  const [removeAttachment, setRemoveAttachment] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    return () => {
      if (coverPreview) URL.revokeObjectURL(coverPreview)
    }
  }, [coverPreview])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const pageCount = Number(totalPages)
    const page = Number(currentPage)
    if (!Number.isInteger(pageCount) || pageCount < 1) {
      setError('Sahifalar soni 1 dan katta butun son bo‘lishi kerak.')
      return
    }
    if (!Number.isInteger(page) || page < 0 || page > pageCount) {
      setError('O‘qilgan sahifalar 0 dan kitob sahifalari sonigacha bo‘lishi kerak.')
      return
    }

    setBusy(true)
    try {
      const saved = await saveBook(
        {
          ...(initialBook
            ? {
                id: initialBook.id,
                createdAt: initialBook.createdAt,
                coverUrl: initialBook.coverUrl,
                coverPath: initialBook.coverPath,
                attachmentUrl: initialBook.attachmentUrl,
                attachmentPath: initialBook.attachmentPath,
                attachmentName: initialBook.attachmentName,
                attachmentType: initialBook.attachmentType,
                readerBookmark: initialBook.readerBookmark,
                readerFontSize: initialBook.readerFontSize,
                readerTheme: initialBook.readerTheme,
              }
            : {}),
          title: title.trim(),
          author: author.trim(),
          totalPages: pageCount,
          currentPage: page,
          status,
          favorite,
          description: description.trim(),
          isbn: isbn.trim(),
          coverTone,
          shelfIds,
        },
        cover,
        attachment,
        removeAttachment,
      )
      navigate(`/kitob/${saved.id}`, { replace: true })
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Kitobni saqlab bo‘lmadi.',
      )
    } finally {
      setBusy(false)
    }
  }

  const previewBook = {
    title: title || 'Kitob nomi',
    author: author || 'Muallif',
    coverTone,
    coverUrl: coverPreview,
  }

  return (
    <div className="book-editor-page">
      <Link className="library-back-link" to={initialBook ? `/kitob/${initialBook.id}` : '/katalog'}>
        <ArrowLeft size={15} /> Kutubxonaga qaytish
      </Link>
      <header className="library-page__header">
        <div>
          <p className="library-eyebrow">SHAXSIY KUTUBXONA</p>
          <h1 className="library-page__title">
            {initialBook ? 'Kitobni tahrirlash' : 'Yangi kitob'}
          </h1>
          <p className="library-page__description">
            Kitob ma’lumotlari va muqova rasmini kiriting.
          </p>
        </div>
        <Badge variant="gold">Ma’lumotlar Firebase’da, kitob fayli brauzerda</Badge>
      </header>

      <form className="book-editor" onSubmit={(event) => void handleSubmit(event)}>
        <div className="book-editor__preview">
          <BookCover book={previewBook} size="large" />
          <label className="book-editor__upload">
            <ImagePlus size={16} />
            <span>Muqova yuklash</span>
            <input
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                const file = event.target.files?.[0]
                setCover(file)
                setCoverPreview(file ? URL.createObjectURL(file) : '')
              }}
              type="file"
            />
          </label>
          <small>JPG, PNG yoki WebP · 5 MB gacha</small>
          {initialBook?.coverUrl && !cover && (
            <small>Mavjud muqova saqlanadi</small>
          )}
          <div className="book-file-upload">
            <label className="book-editor__upload">
              <FilePlus2 size={16} />
              <span>{attachment ? 'Boshqa fayl tanlash' : 'PDF / EPUB biriktirish'}</span>
              <input
                accept=".pdf,.epub,application/pdf,application/epub+zip"
                onChange={(event) => {
                  setAttachment(event.target.files?.[0])
                  setRemoveAttachment(false)
                }}
                type="file"
              />
            </label>
            <small>
              {attachment
                ? `${attachment.name} · ${(attachment.size / (1024 * 1024)).toFixed(1)} MB`
                : initialBook?.attachmentType && !removeAttachment
                  ? `Biriktirilgan ${initialBook.attachmentType.toUpperCase()} · ${initialBook.attachmentName || 'brauzer xotirasida'}`
                  : 'PDF · 50 MB gacha / EPUB · 30 MB gacha · brauzer xotirasida'}
            </small>
            {initialBook?.attachmentType && !removeAttachment && !attachment && (
              <Button
                onClick={() => setRemoveAttachment(true)}
                size="small"
                type="button"
                variant="ghost"
              >
                <Trash2 size={13} /> Faylni olib tashlash
              </Button>
            )}
            {removeAttachment && (
              <small className="book-file-upload__removed">Saqlashda mavjud fayl olib tashlanadi</small>
            )}
            {initialBook?.attachmentType && !removeAttachment && !attachment && (
              <Link className="book-file-upload__reader-link" to={`/kitob/${initialBook.id}/oqish`}>
                <BookOpenText size={13} /> O‘qishni davom ettirish
              </Link>
            )}
          </div>
        </div>

        <div className="book-editor__fields">
          <Input
            autoComplete="off"
            label="Kitob nomi"
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Asar nomi"
            required
            value={title}
          />
          <Input
            autoComplete="off"
            label="Muallif"
            onChange={(event) => setAuthor(event.target.value)}
            placeholder="Muallifning ism-familiyasi"
            required
            value={author}
          />
          <div className="book-editor__two-columns">
            <Input
              label="Sahifalar soni"
              min={1}
              onChange={(event) => setTotalPages(event.target.value)}
              required
              type="number"
              value={totalPages}
            />
            <Input
              label="O‘qilgan sahifalar"
              min={0}
              onChange={(event) => setCurrentPage(event.target.value)}
              required
              type="number"
              value={currentPage}
            />
          </div>
          <div className="book-editor__two-columns">
            <Select
              label="Mutolaa holati"
              onChange={(event) => setStatus(event.target.value as BookStatus)}
              value={status}
            >
              <option value="unread">O‘qilmagan</option>
              <option value="reading">O‘qilmoqda</option>
              <option value="read">O‘qilgan</option>
            </Select>
            <Select
              label="Muqova rangi"
              onChange={(event) =>
                setCoverTone(event.target.value as BookCoverTone)
              }
              value={coverTone}
            >
              {coverTones.map((tone) => (
                <option key={tone} value={tone}>
                  {tone === 'forest'
                    ? 'O‘rmon yashili'
                    : tone === 'walnut'
                      ? 'Yong‘oq rang'
                      : tone === 'midnight'
                        ? 'Tun moviysi'
                        : tone === 'sage'
                          ? 'Yumshoq sage'
                          : 'To‘q bordo'}
                </option>
              ))}
            </Select>
          </div>
          <Input
            label="ISBN (ixtiyoriy)"
            onChange={(event) => setIsbn(event.target.value)}
            placeholder="ISBN raqami"
            value={isbn}
          />
          <label className="book-editor__description">
            <span>Asar haqida</span>
            <textarea
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Qisqacha tavsif yoki o‘zingiz uchun qayd…"
              rows={4}
              value={description}
            />
          </label>
          {shelves.length > 0 && (
            <fieldset className="book-editor__shelves">
              <legend>Javonlarga joylash</legend>
              <div>
                {shelves.map((shelf) => (
                  <label key={shelf.id}>
                    <input
                      checked={shelfIds.includes(shelf.id)}
                      onChange={(event) =>
                        setShelfIds((current) =>
                          event.target.checked
                            ? [...current, shelf.id]
                            : current.filter((id) => id !== shelf.id),
                        )
                      }
                      type="checkbox"
                    />
                    {shelf.name}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <label className="book-editor__favorite">
            <input
              checked={favorite}
              onChange={(event) => setFavorite(event.target.checked)}
              type="checkbox"
            />
            Sevimlilarimga qo‘shish
          </label>
          {error && (
            <p className="library-form-error" role="alert">
              {error}
            </p>
          )}
          <div className="book-editor__actions">
            <Button disabled={busy} type="submit">
              {busy ? 'Saqlanmoqda…' : initialBook ? 'O‘zgarishlarni saqlash' : 'Kitobni saqlash'}
            </Button>
            <Button
              disabled={busy}
              onClick={() => navigate(-1)}
              type="button"
              variant="ghost"
            >
              Bekor qilish
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}

function BookFormPage() {
  const { bookId } = useParams()
  const { books, loading } = useLibrary()

  if (loading) return <div className="library-loading">Kutubxona ochilmoqda…</div>

  const book = bookId ? books.find((item) => item.id === bookId) : undefined
  if (bookId && !book) {
    return (
      <EmptyState
        description="Bu kitob o‘chirilgan yoki sizning kutubxonangizda mavjud emas."
        title="Kitob topilmadi"
      />
    )
  }

  return <BookEditor initialBook={book} key={book?.id ?? 'new-book'} />
}

export default BookFormPage
