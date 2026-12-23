import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import {
  Heart,
  Menu,
  MessageCircle,
  ShoppingBag,
  User,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

const NAV_LINKS = [
  { to: '/', label: 'Bosh sahifa', end: true },
  { to: '/menu', label: 'Menyu' },
  { to: '/orders', label: 'Buyurtmalarim' },
  { to: '/favorites', label: 'Sevimlilar' },
  { to: '/chat', label: 'Chat' },
]

export default function Layout() {
  const { isAuthenticated, user } = useAuth()
  const { totalCount } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F2F7] text-[#464255]">
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
          <Link to="/" className="flex items-center gap-2.5 font-extrabold text-xl text-[#464255]">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#00B074] text-white shadow-sm shadow-[#00B074]/25">
              <UtensilsCrossed className="h-5 w-5" />
            </span>
            <span>Sedap</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#00B074]/12 text-[#00B074]'
                      : 'text-[#464255] hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/favorites"
              aria-label="Sevimlilar"
              className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl text-[#464255] hover:bg-slate-100 transition-colors"
            >
              <Heart className="h-5 w-5" />
            </Link>

            <Link
              to="/chat"
              aria-label="Chat"
              className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl text-[#464255] hover:bg-slate-100 transition-colors"
            >
              <MessageCircle className="h-5 w-5" />
            </Link>

            <Link
              to="/cart"
              aria-label="Savat"
              className="relative flex h-10 items-center gap-2 rounded-xl bg-[#00B074]/12 px-3 text-sm font-bold text-[#00B074] hover:bg-[#00B074]/20 transition-colors"
            >
              <ShoppingBag className="h-5 w-5" />
              <span className="hidden sm:inline">Savat</span>
              {totalCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#00B074] px-1.5 text-[11px] font-bold text-white">
                  {totalCount}
                </span>
              )}
            </Link>

            <Link
              to={isAuthenticated ? '/profile' : '/login'}
              className="hidden sm:inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-[#464255] hover:bg-slate-50 transition-colors"
            >
              <User className="h-4 w-4 text-[#00B074]" />
              <span>{isAuthenticated ? user?.name || 'Profil' : 'Kirish'}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Menyu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-[#464255] md:hidden cursor-pointer"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-slate-100 bg-white px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2.5 text-sm font-semibold ${
                      isActive ? 'bg-[#00B074]/12 text-[#00B074]' : 'text-[#464255]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to={isAuthenticated ? '/profile' : '/login'}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#00B074]"
              >
                {isAuthenticated ? user?.name || 'Profil' : 'Kirish'}
              </NavLink>
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200/70 bg-white py-4 text-center text-xs text-[#464255]/60">
        Sedap — Mazali taomlar yetkazib berish xizmati
      </footer>
    </div>
  )
}
