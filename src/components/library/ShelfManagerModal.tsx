import { useState } from 'react'
import type { FormEvent } from 'react'
import { Layers3, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button, EmptyState, Input, Modal } from '../ui'
import { useLibrary } from '../../contexts/library-context'
import type { Shelf } from '../../types/library'

interface ShelfManagerModalProps {
  open: boolean
  onClose: () => void
  onSelectShelf: (shelfId: string) => void
  onShelfDeleted: (shelfId: string) => void
}

function ShelfManagerModal({
  onClose,
  onSelectShelf,
  onShelfDeleted,
  open,
}: ShelfManagerModalProps) {
  const { books, deleteShelf, saveShelf, shelves } = useLibrary()
  const [editing, setEditing] = useState<Shelf | null>(null)
  const [name, setName] = useState('')
  const [plaque, setPlaque] = useState('')
  const [removing, setRemoving] = useState<Shelf | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function resetForm() {
    setEditing(null)
    setName('')
    setPlaque('')
    setError('')
  }

  function close() {
    resetForm()
    setRemoving(null)
    onClose()
  }

  function startNewShelf() {
    resetForm()
    setRemoving(null)
  }

  function startEdit(shelf: Shelf) {
    setEditing(shelf)
    setName(shelf.name)
    setPlaque(shelf.plaque)
    setRemoving(null)
    setError('')
  }

  function selectShelf(shelfId: string) {
    resetForm()
    onSelectShelf(shelfId)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) {
      setError('Javon nomini kiriting.')
      return
    }

    const shelfId = editing?.id ?? crypto.randomUUID()
    setBusy(true)
    setError('')
    try {
      await saveShelf({
        id: shelfId,
        name: name.trim(),
        plaque: plaque.trim() || name.trim().toLocaleUpperCase(),
        ...(editing ? { createdAt: editing.createdAt } : {}),
      })
      onSelectShelf(shelfId)
      resetForm()
      onClose()
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Javonni saqlab bo‘lmadi.',
      )
    } finally {
      setBusy(false)
    }
  }

  async function confirmDelete() {
    if (!removing) return
    const deletedShelfId = removing.id
    setBusy(true)
    setError('')
    try {
      await deleteShelf(deletedShelfId)
      setRemoving(null)
      resetForm()
      onShelfDeleted(deletedShelfId)
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : 'Javonni o‘chirib bo‘lmadi.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      className="shelf-manager-dialog"
      description={
        removing
          ? 'Javondagi kitoblar umumiy javonga qaytariladi.'
          : 'Shaxsiy javonlaringizni yarating, tanlang va tartiblang.'
      }
      footer={
        removing ? (
          <>
            <Button disabled={busy} onClick={() => setRemoving(null)} variant="ghost">
              Bekor qilish
            </Button>
            <Button disabled={busy} onClick={() => void confirmDelete()} variant="danger">
              {busy ? 'O‘chirilmoqda…' : 'Javonni o‘chirish'}
            </Button>
          </>
        ) : undefined
      }
      onClose={close}
      open={open}
      size="wide"
      title={removing ? `“${removing.name}” javonini o‘chirish` : 'Javonlarni boshqarish'}
    >
      {removing ? (
        <div className="shelf-manager__confirm">
          {error && <p className="library-form-error" role="alert">{error}</p>}
          <p>
            <strong>{removing.name}</strong> javonini o‘chirishni xohlaysizmi?
            Kitoblaringiz saqlanadi, faqat ushbu javondan olinadi.
          </p>
        </div>
      ) : (
        <div className="shelf-manager">
          <form
            className="shelf-editor"
            onSubmit={(event) => void handleSubmit(event)}
          >
            <div className="shelf-editor__icon">
              {editing ? <Pencil size={18} /> : <Plus size={19} />}
            </div>
            <p className="library-eyebrow">
              {editing ? 'TO‘PLAMNI YANGILASH' : 'YANGI TO‘PLAM'}
            </p>
            <h2>{editing ? 'Javonni tahrirlash' : 'Yangi javon yarating'}</h2>
            <Input
              label="Javon nomi"
              onChange={(event) => setName(event.target.value)}
              placeholder="Masalan, Tarixiy romanlar"
              required
              value={name}
            />
            <Input
              hint="Javon oldidagi bezakli lavhada ko‘rinadi."
              label="Lavha matni"
              onChange={(event) => setPlaque(event.target.value)}
              placeholder="TARIXIY ASARLAR"
              value={plaque}
            />
            {error && <p className="library-form-error" role="alert">{error}</p>}
            <div className="shelf-editor__actions">
              <Button disabled={busy} type="submit">
                {busy
                  ? 'Saqlanmoqda…'
                  : editing
                    ? 'O‘zgarishlarni saqlash'
                    : 'Javon yaratish'}
              </Button>
              {editing && (
                <Button disabled={busy} onClick={resetForm} type="button" variant="ghost">
                  Bekor qilish
                </Button>
              )}
            </div>
          </form>

          <section aria-label="Mening javonlarim" className="shelves-list">
            <div className="shelf-manager__list-heading">
              <div>
                <p className="library-eyebrow">SHAXSIY TARTIB</p>
                <h2>Mening javonlarim</h2>
              </div>
              <Button disabled={busy} onClick={startNewShelf} size="small" variant="secondary">
                <Plus aria-hidden="true" size={14} />
                Yangi javon
              </Button>
            </div>
            {shelves.length ? (
              <div className="shelves-list__items shelf-manager__list-items">
                {shelves.map((shelf) => {
                  const bookCount = books.filter((book) =>
                    book.shelfIds.includes(shelf.id),
                  ).length
                  return (
                    <article className="shelf-list-item" key={shelf.id}>
                      <span className="shelf-list-item__icon">
                        <Layers3 size={18} />
                      </span>
                      <div className="shelf-list-item__info">
                        <h3>{shelf.name}</h3>
                        <p>{shelf.plaque}</p>
                        <small>{bookCount} ta kitob</small>
                      </div>
                      <button
                        className="shelf-list-item__view"
                        disabled={busy}
                        onClick={() => selectShelf(shelf.id)}
                        type="button"
                      >
                        Ko‘rish
                      </button>
                      <button
                        aria-label={`${shelf.name} javonini tahrirlash`}
                        className="shelf-list-item__icon-button"
                        onClick={() => startEdit(shelf)}
                        disabled={busy}
                        type="button"
                      >
                        <Pencil aria-hidden="true" size={15} />
                      </button>
                      <button
                        aria-label={`${shelf.name} javonini o‘chirish`}
                        className="shelf-list-item__icon-button shelf-list-item__icon-button--danger"
                        disabled={busy}
                        onClick={() => {
                          setRemoving(shelf)
                          setError('')
                        }}
                        type="button"
                      >
                        <Trash2 aria-hidden="true" size={15} />
                      </button>
                    </article>
                  )
                })}
              </div>
            ) : (
              <EmptyState
                description="Yangi javon yarating, so‘ng kitoblarni tahrirlash oynasidan unga joylang."
                title="Hali maxsus javonlar yo‘q"
              />
            )}
          </section>
        </div>
      )}
    </Modal>
  )
}

export default ShelfManagerModal
