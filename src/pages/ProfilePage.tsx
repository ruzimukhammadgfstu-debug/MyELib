import { useState } from 'react'
import type { FormEvent } from 'react'
import { BookOpen, CircleUserRound, Mail } from 'lucide-react'
import { useAuth } from '../contexts/auth-context'
import { useLibrary } from '../contexts/library-context'
import { updateAccountDisplayName } from '../services/authService'
import { Button, Input } from '../components/ui'
import type { ReaderProfile } from '../types/library'

function ProfileForm({ profile }: { profile: ReaderProfile | null }) {
  const { user } = useAuth()
  const { books, saveProfile } = useLibrary()
  const [name, setName] = useState(profile?.displayName ?? user?.displayName ?? '')
  const [bio, setBio] = useState(profile?.bio ?? '')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) {
      setError('Ism va familiyangizni kiriting.')
      return
    }

    setBusy(true)
    setError('')
    setNotice('')
    try {
      const readerProfile = {
        displayName: name.trim(),
        email: user?.email ?? '',
        dailyGoalMinutes: profile?.dailyGoalMinutes ?? 30,
        bio: bio.trim(),
      }
      await updateAccountDisplayName(name.trim())
      await saveProfile(readerProfile)
      setNotice('Profil ma’lumotlari saqlandi.')
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Profilni saqlab bo‘lmadi.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="profile-page">
      <header className="library-page__header">
        <div>
          <p className="library-eyebrow">SIZNING SHAXSIY MA’LUMOTLARINGIZ</p>
          <h1 className="library-page__title">Kitobxon profili</h1>
          <p className="library-page__description">
            Mutolaa olamingizga o‘zingiz haqingizda qisqacha.
          </p>
        </div>
      </header>

      <div className="profile-layout">
        <aside className="profile-summary">
          <span className="profile-summary__avatar">
            {user?.photoURL ? (
              <img alt="" src={user.photoURL} />
            ) : (
              <CircleUserRound size={42} strokeWidth={1.2} />
            )}
          </span>
          <h2>{profile?.displayName ?? user?.displayName ?? 'Kitobxon'}</h2>
          <p>
            <Mail size={14} /> {user?.email}
          </p>
          <span className="profile-summary__rule" />
          <div>
            <strong>{books.length}</strong>
            <small>shaxsiy kutubxonadagi kitoblar</small>
          </div>
          <BookOpen aria-hidden="true" className="profile-summary__watermark" size={88} />
        </aside>

        <form className="profile-form" onSubmit={(event) => void handleSubmit(event)}>
          <p className="library-eyebrow">PROFIL TAHRIRI</p>
          <h2>O‘zingiz haqingizda</h2>
          <Input
            autoComplete="name"
            label="Ism va familiya"
            onChange={(event) => setName(event.target.value)}
            required
            value={name}
          />
          <Input
            label="Elektron pochta"
            readOnly
            value={user?.email ?? ''}
          />
          <label className="book-editor__description">
            <span>Qisqacha tanishtiruv</span>
            <textarea
              onChange={(event) => setBio(event.target.value)}
              placeholder="Qaysi kitoblar sizga yaqin?"
              rows={4}
              value={bio}
            />
          </label>
          {error && <p className="library-form-error" role="alert">{error}</p>}
          {notice && <p className="library-form-success" role="status">{notice}</p>}
          <Button disabled={busy} type="submit">
            {busy ? 'Saqlanmoqda…' : 'Profilni saqlash'}
          </Button>
        </form>
      </div>
    </div>
  )
}

function ProfilePage() {
  const { loading, profile } = useLibrary()
  if (loading) return <div className="library-loading">Profil ochilmoqda…</div>
  return <ProfileForm profile={profile} />
}

export default ProfilePage
