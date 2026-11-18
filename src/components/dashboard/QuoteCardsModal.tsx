import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Copy, Quote } from 'lucide-react'
import { Button, Modal } from '../ui'

const quoteCards = [
  'Har bir sahifa — o‘zingizga ochilgan yangi bir eshik.',
  'Shoshilmay o‘qilgan satr ham uzoq yo‘lga boshlaydi.',
  'Kitob jim turadi, ammo tinglashga tayyor qalb bilan suhbatlashadi.',
  'Bugun o‘qilgan bir necha sahifa ertangi fikrlaringizga nur bo‘ladi.',
  'Mutolaa — o‘z qalbingizga ajratilgan eng sokin vaqt.',
  'Yaxshi hikoya tugaydi, lekin unda topilgan ma’no siz bilan qoladi.',
]

interface QuoteCardsModalProps {
  open: boolean
  onClose: () => void
}

function QuoteCardsModal({ open, onClose }: QuoteCardsModalProps) {
  const [index, setIndex] = useState(0)
  const [message, setMessage] = useState('')

  function showQuote(nextIndex: number) {
    setIndex((nextIndex + quoteCards.length) % quoteCards.length)
    setMessage('')
  }

  async function copyQuote() {
    try {
      await navigator.clipboard.writeText(`“${quoteCards[index]}”\n— eLIB`)
      setMessage('Iqtibos nusxalandi.')
    } catch (error) {
      setMessage(
        error instanceof Error
          ? 'Nusxalab bo‘lmadi. Brauzer clipboard ruxsatini tekshiring.'
          : 'Iqtibosni nusxalab bo‘lmadi.',
      )
    }
  }

  return (
    <Modal
      description="Mutolaa kayfiyatingizga mos kartochkani tanlang."
      onClose={onClose}
      open={open}
      title="Iqtiboslar kartochkasi"
    >
      <div className="quote-card">
        <span aria-hidden="true" className="quote-card__ornament"><Quote size={22} /></span>
        <p aria-live="polite" className="quote-card__text">{quoteCards[index]}</p>
        <div className="quote-card__footer">
          <span>eLIB · Mutolaa ilhomi</span>
          <span>{String(index + 1).padStart(2, '0')} / {String(quoteCards.length).padStart(2, '0')}</span>
        </div>
      </div>
      <div className="quote-card__controls">
        <Button
          aria-label="Oldingi iqtibos"
          onClick={() => showQuote(index - 1)}
          size="small"
          variant="secondary"
        >
          <ArrowLeft aria-hidden="true" size={15} /> Oldingi
        </Button>
        <Button onClick={() => void copyQuote()} size="small" variant="secondary">
          {message === 'Iqtibos nusxalandi.' ? (
            <Check aria-hidden="true" size={15} />
          ) : (
            <Copy aria-hidden="true" size={15} />
          )}
          Nusxalash
        </Button>
        <Button
          aria-label="Keyingi iqtibos"
          onClick={() => showQuote(index + 1)}
          size="small"
        >
          Keyingi <ArrowRight aria-hidden="true" size={15} />
        </Button>
      </div>
      {message && (
        <p
          className={`quote-card__message${message === 'Iqtibos nusxalandi.' ? ' quote-card__message--success' : ''}`}
          role={message === 'Iqtibos nusxalandi.' ? 'status' : 'alert'}
        >
          {message}
        </p>
      )}
    </Modal>
  )
}

export default QuoteCardsModal
