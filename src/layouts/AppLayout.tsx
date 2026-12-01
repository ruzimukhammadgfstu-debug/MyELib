import { useCallback, useEffect, useState } from 'react'
import {
  BarChart3,
  BookMarked,
  BookHeart,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  Command,
  House,
  LibraryBig,
  LogOut,
  Menu,
  Search,
  Settings2,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/auth-context'
import QuoteJournalDrawer from '../components/library/QuoteJournalDrawer'

type NavigationItem = {
  label: string
  icon: LucideIcon
} & (
  | { path: string; end?: boolean; action?: never }
  | { path?: never; action: 'quote-journal' }
)

const navigationItems: NavigationItem[] = [
  { label: 'Bosh sahifa', path: '/', icon: House, end: true },
  { label: 'Kitob javoni', path: '/javon', icon: LibraryBig },
  { label: 'Kutubxonam', path: '/katalog', icon: BookOpen },
  { label: 'O‘qish kundaligi', path: '/kundalik', icon: BookMarked },
  { label: 'Iqtiboslar', action: 'quote-journal', icon: BookHeart },
  { label: 'Statistika', path: '/statistika', icon: BarChart3 },
  { label: 'Sozlamalar', path: '/sozlamalar', icon: Settings2 },
  { label: 'Profil', path: '/profil', icon: CircleUserRound },
]

function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const [quoteJournalOpen, setQuoteJournalOpen] = useState(false)
  const [quickSearch, setQuickSearch] = useState('')
  const { user } = useAuth()
  const displayName = user?.displayName?.trim() || 'Kitobxon'
  const location = useLocation()
  const navigate = useNavigate()
  const closeQuoteJournal = useCallback(() => setQuoteJournalOpen(false), [])
  const currentPage =
    navigationItems.find((item) => {
      if (item.action === 'quote-journal') return false
      return item.end
        ? location.pathname === item.path
        : location.pathname.startsWith(item.path)
    })?.label ??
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
          {navigationItems.map((item) => {
            const Icon = item.icon
            if (item.action === 'quote-journal') {
              return (
                <button
                  aria-controls="quote-journal-drawer"
                  aria-expanded={quoteJournalOpen}
                  aria-haspopup="dialog"
                  aria-label={collapsed ? item.label : undefined}
                  className={`app-nav__link app-nav__link--button${
                    quoteJournalOpen ? ' app-nav__link--active' : ''
                  }`}
                  key={item.action}
                  onClick={() => {
                    setDrawerOpen(false)
                    setQuoteJournalOpen(true)
                  }}
                  title={collapsed ? item.label : undefined}
                  type="button"
                >
                  <Icon aria-hidden="true" className="app-nav__icon" size={18} />
                  <span className="app-nav__text">{item.label}</span>
                  <span aria-hidden="true" className="app-nav__active-mark" />
                </button>
              )
            }
            return (
              <NavLink
                aria-label={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `app-nav__link${isActive ? ' app-nav__link--active' : ''}`
                }
                end={item.end}
                key={item.path}
                onClick={() => setDrawerOpen(false)}
                title={collapsed ? item.label : undefined}
                to={item.path}
              >
                <Icon aria-hidden="true" className="app-nav__icon" size={18} />
                <span className="app-nav__text">{item.label}</span>
                <span aria-hidden="true" className="app-nav__active-mark" />
              </NavLink>
            )
          })}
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
          <div className="app-header__tools">
            <form
              className="app-header__search"
              onSubmit={(event) => {
                event.preventDefault()
                const query = quickSearch.trim()
                navigate(query ? `/katalog?search=${encodeURIComponent(query)}` : '/katalog')
              }}
              role="search"
            >
              <Search aria-hidden="true" size={16} />
              <input
                aria-label="Kitoblarni izlash"
                onChange={(event) => setQuickSearch(event.target.value)}
                placeholder="Kitob izlash…"
                type="search"
                value={quickSearch}
              />
              <button aria-label="Qidirish" type="submit">
                <Search aria-hidden="true" size={15} />
              </button>
            </form>
            <NavLink
              aria-label={`Profil: ${displayName}`}
              className="app-header__profile"
              to="/profil"
            >
              {user?.photoURL ? (
                <img alt="" src={user.photoURL} />
              ) : (
                <CircleUserRound aria-hidden="true" size={20} />
              )}
            </NavLink>
          </div>
        </header>

        <main className="app-content">
          <Outlet />
        </main>
      </div>
      <QuoteJournalDrawer
        onClose={closeQuoteJournal}
        open={quoteJournalOpen}
      />
    </div>
  )
}

export default AppLayout
