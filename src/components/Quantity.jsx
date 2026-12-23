import { Minus, Plus } from 'lucide-react'

export default function Quantity({ value = 1, onDecrease, onIncrease, min = 0 }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-1">
      <button
        type="button"
        onClick={onDecrease}
        disabled={value <= min}
        aria-label="Kamaytirish"
        className="flex h-6 w-6 items-center justify-center rounded-lg text-[#464255] hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="min-w-5 text-center text-sm font-bold text-[#464255]">
        {value}
      </span>
      <button
        type="button"
        onClick={onIncrease}
        aria-label="Ko'paytirish"
        className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#00B074]/12 text-[#00B074] hover:bg-[#00B074]/20 cursor-pointer"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
