import { AlertCircle, Inbox, Loader2, RefreshCw } from 'lucide-react'

const VARIANTS = {
  primary: 'bg-[#00B074] text-white hover:bg-[#009662] shadow-sm shadow-[#00B074]/20',
  secondary: 'bg-[#00B074]/12 text-[#00B074] hover:bg-[#00B074]/20',
  outline: 'border border-slate-200 bg-white text-[#464255] hover:bg-slate-50',
  danger: 'bg-[#FF5B5B] text-white hover:bg-[#e14949]',
  ghost: 'text-[#464255] hover:bg-slate-100',
}

const SIZES = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
  lg: 'h-11 px-5 text-base rounded-xl gap-2',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  )
}

export function Card({ children, className = '', ...props }) {
  return (
    <div
      className={`rounded-2xl bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export function LoadingState({ message = 'Yuklanmoqda...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <Loader2 className="h-7 w-7 animate-spin text-[#00B074]" />
      <p className="text-sm font-medium text-[#464255]/70">{message}</p>
    </div>
  )
}

export function ErrorState({ message = 'Xatolik yuz berdi', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <AlertCircle className="h-8 w-8 text-[#FF5B5B]" />
      <p className="text-sm font-semibold text-[#464255]">{message}</p>
      {onRetry && (
        <Button size="sm" variant="outline" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" />
          Qayta urinish
        </Button>
      )}
    </div>
  )
}

export function EmptyState({ title = "Ma'lumot topilmadi", message = '' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
      <Inbox className="h-8 w-8 text-[#464255]/35" />
      <p className="text-sm font-bold text-[#464255]">{title}</p>
      {message && <p className="text-xs text-[#464255]/65">{message}</p>}
    </div>
  )
}
