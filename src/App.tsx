import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import type { ReactNode } from 'react'
import { AuthProvider } from './contexts/AuthContext'
import { useAuth } from './contexts/auth-context'
import { LibraryProvider } from './contexts/LibraryContext'

const AppLayout = lazy(() => import('./layouts/AppLayout'))
const AuthPage = lazy(() => import('./pages/AuthPage'))
const BookDetailsPage = lazy(() => import('./pages/BookDetailsPage'))
const BookFormPage = lazy(() => import('./pages/BookFormPage'))
const BookReaderPage = lazy(() => import('./pages/BookReaderPage'))
const BookshelfPage = lazy(() => import('./pages/BookshelfPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const FirebaseSetupPage = lazy(() => import('./pages/FirebaseSetupPage'))
const LibraryPage = lazy(() => import('./pages/LibraryPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const ReadingTrackerPage = lazy(() => import('./pages/ReadingTrackerPage'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))
const StatisticsPage = lazy(() => import('./pages/StatisticsPage'))
const SouvenirCollection = lazy(() => import('./SouvenirCollection'))

function PageLoading() {
  return (
    <main className="app-loading" role="status">
      <span className="app-loading__seal" />
      <p>Sahifa tayyorlanmoqda…</p>
    </main>
  )
}

function ProtectedLayout({ children }: { children: ReactNode }) {
  const { configured, error, loading, user } = useAuth()

  if (!configured) return <Navigate replace to="/sozlash" />
  if (loading) {
    return (
      <main className="app-loading" role="status">
        <span className="app-loading__seal" />
        <p>Kutubxonangiz ochilmoqda…</p>
      </main>
    )
  }
  if (error) {
    return (
      <main className="app-loading" role="alert">
        <p>Firebase bilan bog‘lanib bo‘lmadi: {error.message}</p>
      </main>
    )
  }
  if (!user) return <Navigate replace to="/kirish" />

  return <LibraryProvider>{children}</LibraryProvider>
}

function GuestRoute({ children }: { children: ReactNode }) {
  const { configured, user } = useAuth()
  if (!configured) return <Navigate replace to="/sozlash" />
  if (user) return <Navigate replace to="/" />
  return children
}

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route element={<FirebaseSetupPage />} path="/sozlash" />
        <Route
          element={
            <GuestRoute>
              <AuthPage mode="login" />
            </GuestRoute>
          }
          path="/kirish"
        />
        <Route
          element={
            <GuestRoute>
              <AuthPage mode="register" />
            </GuestRoute>
          }
          path="/royxatdan-otish"
        />
        <Route
          element={
            <ProtectedLayout>
              <AppLayout />
            </ProtectedLayout>
          }
        >
          <Route element={<DashboardPage />} path="/" />
          <Route element={<BookshelfPage />} path="/javon" />
          <Route element={<LibraryPage />} path="/katalog" />
          <Route element={<LibraryPage />} path="/sevimlilar" />
          <Route element={<BookFormPage />} path="/kitob-qoshish" />
          <Route element={<BookFormPage />} path="/kitob/:bookId/tahrirlash" />
          <Route element={<BookReaderPage />} path="/kitob/:bookId/oqish" />
          <Route element={<BookDetailsPage />} path="/kitob/:bookId" />
          <Route element={<ReadingTrackerPage />} path="/kundalik" />
          <Route element={<Navigate replace to="/javon" />} path="/reja" />
          <Route element={<StatisticsPage />} path="/statistika" />
          <Route element={<SettingsPage />} path="/sozlamalar" />
          <Route element={<ProfilePage />} path="/profil" />
          <Route element={<SouvenirCollection />} path="/suvenirlar" />
        </Route>
        <Route element={<Navigate replace to="/" />} path="*" />
      </Routes>
    </Suspense>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
