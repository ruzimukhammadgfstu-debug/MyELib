import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { User } from 'firebase/auth'
import { isFirebaseConfigured } from '../services/firebase'
import { AuthContext } from './auth-context'

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    if (!isFirebaseConfigured) return

    let active = true
    let unsubscribe: (() => void) | undefined

    async function connect() {
      try {
        const { subscribeToAuth } = await import('../services/authService')
        const stopListening = await subscribeToAuth(
          (nextUser) => {
            setUser(nextUser)
            setError(null)
            setLoading(false)
          },
          (authError) => {
            setError(authError)
            setLoading(false)
          },
        )
        if (active) unsubscribe = stopListening
        else stopListening()
      } catch (authError) {
        if (!active) return
        setError(
          authError instanceof Error
            ? authError
            : new Error('Autentifikatsiya xizmatiga ulanib bo‘lmadi.'),
        )
        setLoading(false)
      }
    }

    void connect()
    return () => {
      active = false
      unsubscribe?.()
    }
  }, [])

  const value = useMemo(
    () => ({ user, loading, configured: isFirebaseConfigured, error }),
    [error, loading, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
