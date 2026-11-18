import { useEffect, useState } from 'react'
import {
  BarChart3,
  BookMarked,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  Command,
  House,
  LibraryBig,
  LogOut,
  Menu,
  Settings2,
  Sparkles,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/auth-context'

interface NavigationItem {
  label: string
  path: string
  icon: LucideIcon
  end?: boolean
}

const navigationItems: NavigationItem[] = [
  { label: 'Bosh sahifa', path: '/', icon: House, end: true },
  { label: 'Kitob javoni', path: '/javon', icon: LibraryBig },
  { label: 'Kutubxonam', path: '/katalog', icon: BookOpen },
  { label: 'O‘qish kundaligi', path: '/kundalik', icon: BookMarked },
  { label: 'Suvenirlar', path: '/suvenirlar', icon: Sparkles },
  { label: 'Statistika', path: '/statistika', icon: BarChart3 },
  { label: 'Sozlamalar', path: '/sozlamalar', icon: Settings2 },
  { label: 'Profil', path: '/profil', icon: CircleUserRound },
]

function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const { user } = useAuth()
  const displayName = user?.displayName?.trim() || 'Kitobxon'
  const location = useLocation()
  const currentPage =
    navigationItems.find((item) =>
      item.end
        ? location.pathname === item.path
        : location.pathname.startsWith(item.path),
    )?.label ??
    (location.pathname === '/sevimlilar'
      ? 'Sevimlilar'
      : location.pathname === '/kitob-qoshish'
        ? 'Kitob qo‘shish'
        : location.pathname.startsWith('/kitob/')
          ? 'Kitob tafsilotlari'
          : 'Bosh sahifa')

  useEffect(() => {
    if (!drawerOpen) return

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setDrawerOpen(false)
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [drawerOpen])

  return (
    <div className={`app-layout${collapsed ? ' app-layout--collapsed' : ''}`}>
      {drawerOpen && (
        <button
          aria-label="Yon menyuni yopish"
          className="app-drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
          type="button"
        />
      )}

      <aside
        aria-label="Asosiy navigatsiya"
        className={`app-sidebar${drawerOpen ? ' app-sidebar--open' : ''}`}
        id="primary-navigation"
      >
        <div className="app-sidebar__top">
          <NavLink
            aria-label="eLIB bosh sahifasi"
            className="app-brand"
            onClick={() => setDrawerOpen(false)}
            to="/"
          >
            <span aria-hidden="true" className="app-brand__mark">
              <BookOpen size={19} strokeWidth={1.7} />
            </span>
            <span className="app-brand__name">eLIB</span>
            <span className="app-brand__edition">SHAXSIY KUTUBXONA</span>
          </NavLink>
          <button
            aria-label="Yon menyuni yopish"
            className="app-sidebar__mobile-close"
            onClick={() => setDrawerOpen(false)}
            type="button"
          >
            <X size={19} />
          </button>
        </div>

        <div className="app-nav-label">KUTUBXONA</div>
        <nav className="app-nav">
          {navigationItems.map(({ end, icon: Icon, label, path }) => (
            <NavLink
              aria-label={collapsed ? label : undefined}
              className={({ isActive }) =>
                `app-nav__link${isActive ? ' app-nav__link--active' : ''}`
              }
              end={end}
              key={path}
              onClick={() => setDrawerOpen(false)}
              title={collapsed ? label : undefined}
              to={path}
            >
              <Icon aria-hidden="true" className="app-nav__icon" size={18} />
              <span className="app-nav__text">{label}</span>
              <span aria-hidden="true" className="app-nav__active-mark" />
            </NavLink>
          ))}
        </nav>

        <div className="app-sidebar__bottom">
          <div className="app-reading-note">
            <span aria-hidden="true" className="app-reading-note__icon">
              <Command size={16} />
            </span>
            <span className="app-reading-note__text">
              <strong>O‘z olamingiz</strong>
              <small>Har sahifada yangi kashfiyot</small>
            </span>
          </div>
          <div className="app-profile">
            <NavLink
              aria-label="Profil sahifasini ochish"
              className="app-profile__link"
              onClick={() => setDrawerOpen(false)}
              to="/profil"
            >
              <span aria-hidden="true" className="app-profile__avatar">
                {user?.photoURL ? (
                  <img alt="" src={user.photoURL} />
                ) : (
                  <CircleUserRound size={22} strokeWidth={1.5} />
                )}
              </span>
              <span className="app-profile__details">
                <strong>{user?.displayName ?? 'Kitobxon'}</strong>
                <small>{user?.email ?? 'eLIB a’zosi'}</small>
              </span>
            </NavLink>
            <button
              aria-label="Tizimdan chiqish"
              className="app-signout"
              onClick={() => {
                void import('../services/authService')
                  .then(({ signOutAccount }) => signOutAccount())
                  .catch((error: unknown) => {
                    setSignOutError(
                      error instanceof Error
                        ? error.message
                        : 'Tizimdan chiqib bo‘lmadi.',
                    )
                  })
              }}
              type="button"
            >
              <LogOut size={15} />
            </button>
          </div>
          {signOutError && <p className="app-signout-error">{signOutError}</p>}
        </div>

        <button
          aria-label={collapsed ? 'Yon menyuni kengaytirish' : 'Yon menyuni yig‘ish'}
          aria-expanded={!collapsed}
          className="app-sidebar__collapse"
          onClick={() => setCollapsed((value) => !value)}
          type="button"
        >
          {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          <span>{collapsed ? 'Kengaytirish' : 'Menyuni yig‘ish'}</span>
        </button>
      </aside>

      <div className="app-main">
        <header className="app-header">
          <div className="app-header__left">
            <button
              aria-controls="primary-navigation"
              aria-expanded={drawerOpen}
              aria-label="Navigatsiya menyusini ochish"
              className="app-header__menu"
              onClick={() => setDrawerOpen(true)}
              type="button"
            >
              <Menu size={20} />
            </button>
            <div className="app-breadcrumb">
              <span>eLIB</span>
              <ChevronRight aria-hidden="true" size={14} />
              <strong>{currentPage}</strong>
            </div>
          </div>
          <div className="app-header__welcome">
            <span className="app-header__greeting">Xush kelibsiz, {displayName}</span>
            <span aria-hidden="true" className="app-header__ornament">
              ✳
            </span>
          </div>
        </header>

        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
