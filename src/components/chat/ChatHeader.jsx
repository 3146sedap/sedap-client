import { useEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Download,
  Info,
  MoreVertical,
  Phone,
  RotateCcw,
  Search,
  UtensilsCrossed,
  X,
} from 'lucide-react'

export default function ChatHeader({
  restaurant,
  isTyping,
  searchOpen,
  onToggleSearch,
  searchQuery,
  onSearchChange,
  matchCount,
  matchCursor,
  onPrevMatch,
  onNextMatch,
  onToggleInfo,
  onCall,
  onExport,
  onResetDemo,
  isDemo,
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const onOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [])

  return (
    <header className="shrink-0 border-b border-slate-100 bg-white">
      <div className="flex items-center justify-between gap-2 px-3.5 py-3 sm:px-5">
        {/* Brand identity */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00B074] to-[#059669] text-white shadow-sm shadow-[#00B074]/25">
            <UtensilsCrossed className="h-5 w-5" />
            <span
              className="absolute -right-0.5 -bottom-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500"
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-[15px] font-extrabold tracking-tight text-[#464255] sm:text-base">
                {restaurant.name}
              </h1>
              <span className="hidden rounded-full bg-[#00B074]/12 px-2 py-0.5 text-[10px] font-bold text-[#00B074] sm:inline-flex">
                Rasmiy
              </span>
            </div>
            <p className="truncate text-xs text-[#464255]/60">
              {isTyping ? (
                <span className="font-semibold text-[#00B074]">
                  Operator javob yozmoqda...
                </span>
              ) : (
                <>
                  <span className="font-semibold text-[#00B074]">Onlayn</span>
                  <span className="hidden sm:inline"> · {restaurant.replyTime}</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onCall}
            title={`Qo'ng'iroq qilish: ${restaurant.phone}`}
            aria-label="Restoranga qo'ng'iroq qilish"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#464255]/70 transition hover:bg-[#00B074]/10 hover:text-[#00B074] cursor-pointer"
          >
            <Phone className="h-[18px] w-[18px]" />
          </button>

          <button
            type="button"
            onClick={onToggleSearch}
            title="Xabarlar ichida qidirish"
            aria-label="Xabarlarni qidirish"
            className={`flex h-9 w-9 items-center justify-center rounded-xl transition cursor-pointer ${
              searchOpen
                ? 'bg-[#00B074]/12 text-[#00B074]'
                : 'text-[#464255]/70 hover:bg-slate-100 hover:text-[#464255]'
            }`}
          >
            <Search className="h-[18px] w-[18px]" />
          </button>

          <button
            type="button"
            onClick={onToggleInfo}
            title="Restoran va buyurtma haqida"
            aria-label="Restoran va buyurtma ma'lumotlari"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#464255]/70 transition hover:bg-slate-100 hover:text-[#464255] lg:hidden cursor-pointer"
          >
            <Info className="h-[18px] w-[18px]" />
          </button>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Boshqa amallar"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-[#464255]/70 transition hover:bg-slate-100 hover:text-[#464255] cursor-pointer"
            >
              <MoreVertical className="h-[18px] w-[18px]" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-[calc(100%+6px)] z-30 w-52 overflow-hidden rounded-2xl border border-slate-100 bg-white py-1.5 shadow-xl">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    onExport()
                  }}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-xs font-semibold text-[#464255] transition hover:bg-slate-50 cursor-pointer"
                >
                  <Download className="h-4 w-4 text-[#00B074]" />
                  Yozishuvni yuklab olish
                </button>
                {isDemo && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      onResetDemo()
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-xs font-semibold text-[#FF5B5B] transition hover:bg-[#FF5B5B]/8 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Demo suhbatni tiklash
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable in-chat search */}
      {searchOpen && (
        <div className="flex items-center gap-2 border-t border-slate-100 bg-[#F9FAFB] px-3.5 py-2 sm:px-5">
          <Search className="h-4 w-4 shrink-0 text-[#464255]/45" />
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Xabarlar ichida qidirish..."
            className="min-w-0 flex-1 bg-transparent text-sm text-[#464255] placeholder-[#464255]/45 outline-none"
          />
          {searchQuery && (
            <span className="shrink-0 text-xs font-semibold text-[#464255]/60">
              {matchCount === 0
                ? '0 ta'
                : `${(matchCursor % matchCount) + 1}/${matchCount}`}
            </span>
          )}
          <button
            type="button"
            disabled={matchCount === 0}
            onClick={onPrevMatch}
            aria-label="Oldingi natija"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#464255]/70 hover:bg-slate-200/70 disabled:opacity-35 cursor-pointer"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={matchCount === 0}
            onClick={onNextMatch}
            aria-label="Keyingi natija"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#464255]/70 hover:bg-slate-200/70 disabled:opacity-35 cursor-pointer"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onToggleSearch}
            aria-label="Qidiruvni yopish"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#464255]/70 hover:bg-slate-200/70 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </header>
  )
}
