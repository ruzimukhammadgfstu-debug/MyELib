import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, BookOpen, Eye, EyeOff } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Button, Input } from '../components/ui'
import { useAuth } from '../contexts/auth-context'

interface AuthPageProps {
  mode: 'login' | 'register'
}

function firebaseErrorMessage(error: unknown) {
  const code =
    typeof error === 'object' && error && 'code' in error
      ? String(error.code)
      : ''
  const messages: Record<string, string> = {
    'auth/email-already-in-use': 'Bu elektron pochta allaqachon ro‘yxatdan o‘tgan.',
    'auth/invalid-credential': 'Elektron pochta yoki maxfiy so‘z noto‘g‘ri.',
    'auth/invalid-email': 'Elektron pochta manzili noto‘g‘ri kiritilgan.',
    'auth/too-many-requests': 'Urinishlar soni oshdi. Birozdan so‘ng qayta urinib ko‘ring.',
    'auth/weak-password': 'Maxfiy so‘z kamida 6 belgidan iborat bo‘lishi kerak.',
    'auth/network-request-failed': 'Tarmoq bilan bog‘lanib bo‘lmadi.',
    'auth/operation-not-allowed':
      'Firebase Console’da Email/Password kirish usulini yoqing.',
  }
  return messages[code] ?? 'So‘rov bajarilmadi. Firebase sozlamalarini tekshiring.'
}

function AuthPage({ mode }: AuthPageProps) {
  const { configured, user } = useAuth()
  const navigate = useNavigate()
  const isRegister = mode === 'register'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (!configured) return <Navigate replace to="/sozlash" />
  if (user) return <Navigate replace to="/" />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { createAccount, signIn } = await import('../services/authService')
      if (isRegister) await createAccount(name.trim(), email.trim(), password)
      else await signIn(email.trim(), password)
      navigate('/', { replace: true })
    } catch (authError) {
      setError(firebaseErrorMessage(authError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <Link aria-label="Bosh sahifaga qaytish" className="auth-back" to="/">
        <ArrowLeft size={16} /> eLIB haqida
      </Link>
      <section aria-labelledby="auth-title" className="auth-card">
        <div aria-hidden="true" className="auth-brand">
          <span>
            <BookOpen size={24} strokeWidth={1.5} />
          </span>
          <strong>eLIB</strong>
        </div>
        <p className="auth-eyebrow">SIZNING SHAXSIY KUTUBXONANGIZ</p>
        <h1 id="auth-title">
          {isRegister ? 'Yangi sahifa oching' : 'Kutubxonangizga qayting'}
        </h1>
        <p className="auth-description">
          {isRegister
            ? 'Kitoblaringiz uchun o‘zingizga tegishli sokin makon yarating.'
            : 'Shaxsiy kitob javoningiz sizni kutmoqda.'}
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <Input
              autoComplete="name"
              label="Ism va familiya"
              onChange={(event) => setName(event.target.value)}
              placeholder="Masalan, Aziza Karimova"
              required
              value={name}
            />
          )}
          <Input
            autoComplete="email"
            label="Elektron pochta"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="siz@example.com"
            required
            type="email"
            value={email}
          />
          <div className="auth-password-field">
            <Input
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              label="Maxfiy so‘z"
              minLength={6}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Kamida 6 belgi"
              required
              type={showPassword ? 'text' : 'password'}
              value={password}
            />
            <button
              aria-label={showPassword ? 'Maxfiy so‘zni yashirish' : 'Maxfiy so‘zni ko‘rsatish'}
              className="auth-password-toggle"
              onClick={() => setShowPassword((value) => !value)}
              type="button"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}
          <Button className="auth-submit" disabled={busy} type="submit">
            {busy
              ? 'Tekshirilmoqda…'
              : isRegister
                ? 'Hisob yaratish'
                : 'Kirish'}
          </Button>
        </form>

        <p className="auth-switch">
          {isRegister ? 'Hisobingiz bormi?' : 'Hali eLIB hisobingiz yo‘qmi?'}{' '}
          <Link to={isRegister ? '/kirish' : '/royxatdan-otish'}>
            {isRegister ? 'Kirish' : 'Ro‘yxatdan o‘tish'}
          </Link>
        </p>
      </section>
      <p className="auth-footer">Shaxsiy mutolaa. O‘zingizga xos olam.</p>
    </main>
  )
}

export default AuthPage
