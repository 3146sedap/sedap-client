import { Search, SlidersHorizontal, X } from 'lucide-react'
import { Card } from './ui'

/**
 * Menyu sahifasi uchun qidiruv, saralash va turkumlar filtri (375px mobilga mos).
 */
export default function MenuFilters({
  categories = [],
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  totalCount = 0,
}) {
  return (
    <Card className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#464255]/45" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Taom nomi yoki tarkibi bo'yicha qidiring..."
            aria-label="Taom qidirish"
            className="h-11 w-full rounded-xl border border-slate-200 bg-[#F3F2F7]/60 pr-9 pl-10 text-sm text-[#464255] placeholder-[#464255]/45 transition focus:border-[#00B074] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00B074]/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Qidiruvni tozalash"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-[#464255]/50 hover:bg-slate-200/60 hover:text-[#464255] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="relative flex items-center">
          <SlidersHorizontal className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#464255]/45" />
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            aria-label="Taomlarni saralash"
            className="h-11 w-full rounded-xl border border-slate-200 bg-[#F3F2F7]/60 pr-4 pl-10 text-sm font-semibold text-[#464255] transition focus:border-[#00B074] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00B074]/20 sm:w-48 cursor-pointer"
          >
            <option value="default">Barcha tartib</option>
            <option value="price_asc">Avval arzonroq</option>
            <option value="price_desc">Avval qimmatroq</option>
            <option value="name_asc">Nomi bo'yicha (A–Z)</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => onSelectCategory(null)}
          className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
            selectedCategory === null
              ? 'bg-[#00B074] text-white shadow-sm shadow-[#00B074]/25'
              : 'bg-[#F3F2F7] text-[#464255] hover:bg-[#00B074]/12 hover:text-[#00B074]'
          }`}
        >
          Barchasi
        </button>

        {categories.map((cat) => {
          const isActive = selectedCategory === cat.id
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(isActive ? null : cat.id)}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#00B074] text-white shadow-sm shadow-[#00B074]/25'
                  : 'bg-[#F3F2F7] text-[#464255] hover:bg-[#00B074]/12 hover:text-[#00B074]'
              }`}
            >
              {cat.name}
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-[#464255]/65">
        <span>
          Topildi: <strong className="text-[#464255]">{totalCount}</strong> ta taom
        </span>
        {(selectedCategory !== null || searchQuery.trim() !== '') && (
          <button
            type="button"
            onClick={() => {
              onSelectCategory(null)
              onSearchChange('')
            }}
            className="font-semibold text-[#00B074] hover:underline cursor-pointer"
          >
            Filtrlarni tozalash
          </button>
        )}
      </div>
    </Card>
  )
}
