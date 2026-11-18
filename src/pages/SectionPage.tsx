import { BookOpen } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/auth-context'

const sectionContent: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Xush kelibsiz',
    description:
      'Shaxsiy kutubxonangizga xush kelibsiz. Barcha bo‘limlar chap menyuda sizni kutmoqda.',
  },
  '/javon': {
    title: 'Kitob javoni',
    description: 'Sizning shaxsiy kitoblar olamingiz.',
  },
  '/katalog': {
    title: 'Katalog',
    description: 'Yangi asarlarni kashf etish uchun joy.',
  },
  '/sevimlilar': {
    title: 'Sevimlilar',
    description: 'Qalbga yaqin asarlaringiz uchun alohida javon.',
  },
  '/kitob-qoshish': {
    title: 'Kitob qo‘shish',
    description: 'Kutubxonangizni yangi asarlar bilan boyiting.',
  },
  '/kundalik': {
    title: 'O‘qish kundaligi',
    description: 'Mutolaa taassurotlaringiz uchun shaxsiy sahifalar.',
  },
  '/reja': {
    title: 'O‘qish rejasi',
    description: 'Kelgusi mutolaa rejalaringiz uchun sokin makon.',
  },
  '/statistika': {
    title: 'Statistika',
    description: 'Mutolaa yo‘lingizning umumiy manzarasi.',
  },
  '/sozlamalar': {
    title: 'Sozlamalar',
    description: 'eLIB tajribangizni o‘zingizga moslang.',
  },
}

function SectionPage() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const displayName = user?.displayName?.trim() || 'Kitobxon'
  const section = sectionContent[pathname] ?? {
    title: 'Sahifa topilmadi',
    description: 'Kechirasiz, siz izlagan sahifa mavjud emas.',
  }
  const title =
    pathname === '/' ? `${section.title}, ${displayName}` : section.title

  return (
    <section aria-labelledby="section-title" className="app-welcome">
      <p className="app-welcome__eyebrow">SIZNING SHAXSIY KUTUBXONANGIZ</p>
      <h1 className="app-welcome__title" id="section-title">
        {title}
      </h1>
      <p className="app-welcome__description">{section.description}</p>
      <div aria-hidden="true" className="app-welcome__divider">
        <span />
        <BookOpen size={17} strokeWidth={1.5} />
        <span />
      </div>
      <p className="app-welcome__note">Ushbu bo‘lim tez orada ochiladi</p>
    </section>
  )
}

export default SectionPage
