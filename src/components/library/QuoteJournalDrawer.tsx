import { AnimatePresence, motion } from 'framer-motion'
import { BookHeart, X } from 'lucide-react'
import { createPortal } from 'react-dom'
import { useEffect, useRef } from 'react'
import DiaryQuoteCards from './DiaryQuoteCards'
import { useLibrary } from '../../contexts/library-context'

interface QuoteJournalDrawerProps {
  open: boolean
  onClose: () => void
}

function QuoteJournalDrawer({ onClose, open }: QuoteJournalDrawerProps) {
  const { books } = useLibrary()
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }, [onClose, open])

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          animate={{ opacity: 1 }}
          className="quote-journal-drawer__layer"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose()
          }}
        >
          <motion.aside
            animate={{ x: 0 }}
            aria-label="Iqtiboslar va estetik kundalik"
            aria-modal="true"
            className="quote-journal-drawer"
            exit={{ x: '100%' }}
            id="quote-journal-drawer"
            initial={{ x: '100%' }}
            role="dialog"
            onKeyDown={(event) => {
              if (event.key !== 'Tab') return
              const focusable = event.currentTarget.querySelectorAll<HTMLElement>(
                'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]',
              )
              const first = focusable.item(0)
              const last = focusable.item(focusable.length - 1)
              if (event.shiftKey && document.activeElement === first) {
                event.preventDefault()
                last?.focus()
              } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault()
                first?.focus()
              }
            }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
          >
            <header className="quote-journal-drawer__header">
              <div>
                <p className="library-eyebrow">ESDA QOLGAN SATRLAR</p>
                <h2><BookHeart aria-hidden="true" size={20} /> Iqtiboslar kundaligi</h2>
              </div>
              <button
                aria-label="Iqtiboslar panelini yopish"
                className="quote-journal-drawer__close"
                onClick={onClose}
                ref={closeButtonRef}
                type="button"
              >
                <X size={17} />
              </button>
            </header>
            <div className="quote-journal-drawer__body">
              <DiaryQuoteCards books={books} />
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

export default QuoteJournalDrawer
