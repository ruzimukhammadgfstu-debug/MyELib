import { useState } from 'react'
import type { FormEvent } from 'react'
import { LogOut, ShieldCheck, Target } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button, Input } from '../components/ui'
import { useLibrary } from '../contexts/library-context'
import { signOutAccount } from '../services/authService'
import type { ReaderProfile } from '../types/library'

function SettingsForm({ profile }: { profile: ReaderProfile | null }) {
  const { saveProfile } = useLibrary()
  const navigate = useNavigate()
  const [goal, setGoal] = useState(String(profile?.dailyGoalMinutes ?? 30))
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  async function saveGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const dailyGoalMinutes = Number(goal)
    if (!Number.isInteger(dailyGoalMinutes) || dailyGoalMinutes < 1 || dailyGoalMinutes > 1440) {
      setError('Kunlik maqsad 1 dan 1440 daqiqagacha bo‘lishi kerak.')
      return
    }

    setBusy(true)
    setError('')
    setNotice('')
    try {
      await saveProfile({
        displayName: profile?.displayName ?? 'Kitobxon',
        email: profile?.email ?? '',
        dailyGoalMinutes,
        bio: profile?.bio ?? '',
      })
      setNotice('Kunlik mutolaa maqsadi saqlandi.')
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : 'Sozlamani saqlab bo‘lmadi.',
      )
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    setBusy(true)
    setError('')
    try {
      await signOutAccount()
      navigate('/kirish', { replace: true })
    } catch (signOutError) {
      setError(
        signOutError instanceof Error ? signOutError.message : 'Tizimdan chiqib bo‘lmadi.',
      )
      setBusy(false)
    }
  }

  return (
    <div className="settings-page">
      <header className="library-page__header">
        <div>
          <p className="library-eyebrow">E L I B   ·   S H A X S I Y   M A K O N</p>
          <h1 className="library-page__title">Sozlamalar</h1>
          <p className="library-page__description">
            O‘qish odatlaringizga mos sokin muhit yarating.
          </p>
        </div>
      </header>

      <section className="settings-panel">
        <div className="settings-panel__icon">
          <Target size={19} />
        </div>
        <div className="settings-panel__content">
          <p className="library-eyebrow">MUTOLAA ODATI</p>
          <h2>Kunlik o‘qish maqsadi</h2>
          <p>Har kuni mutolaaga ajratmoqchi bo‘lgan vaqtingizni belgilang.</p>
          <form className="settings-goal-form" onSubmit={(event) => void saveGoal(event)}>
            <Input
              label="Daqiqa / kun"
              max={1440}
              min={1}
              onChange={(event) => setGoal(event.target.value)}
              type="number"
              value={goal}
            />
            <Button disabled={busy} type="submit">
              Maqsadni saqlash
            </Button>
          </form>
          {notice && <p className="library-form-success" role="status">{notice}</p>}
        </div>
      </section>

      <section className="settings-security">
        <span>
          <ShieldCheck size={18} />
        </span>
        <div>
          <h2>Hisobingiz himoyalangan</h2>
          <p>Kitoblaringiz Firebase hisobingiz bilan bog‘langan va faqat sizga ko‘rinadi.</p>
        </div>
      </section>

      {error && <p className="library-form-error" role="alert">{error}</p>}
      <Button disabled={busy} onClick={() => void signOut()} variant="secondary">
        <LogOut size={15} /> Tizimdan chiqish
      </Button>
    </div>
  )
}

function SettingsPage() {
  const { loading, profile } = useLibrary()
  if (loading) return <div className="library-loading">Sozlamalar ochilmoqda…</div>
  return <SettingsForm profile={profile} />
}

export default SettingsPage
