import { Link } from 'react-router-dom'
import {
  ChevronRight,
  Clock,
  HelpCircle,
  MapPin,
  Phone,
  Send,
  ShoppingBag,
  Star,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { formatCurrency, getStatusMeta } from '../../lib/format'
import { Button } from '../ui'
import { FAQ_ITEMS, ORDER_STEPS, getOrderTotal } from './chatUtils'

export default function SupportSidebar({
  restaurant,
  activeOrder,
  onSendOrder,
  onAskQuestion,
  onClose,
}) {
  const orderStepIndex = activeOrder
    ? ORDER_STEPS.findIndex((s) => s.key === activeOrder.status)
    : -1
  const statusMeta = activeOrder ? getStatusMeta(activeOrder.status) : null
  const orderTotal = activeOrder
    ? activeOrder.total ?? getOrderTotal(activeOrder)
    : 0

  return (
    <aside className="flex h-full min-h-0 flex-col bg-white" aria-label="Restoran va buyurtma">
      {/* Header (mobile close) */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-3.5 lg:hidden">
        <h2 className="text-sm font-extrabold text-[#464255]">
          Restoran va buyurtma
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Yopish"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#464255]/60 hover:bg-slate-100 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-4 [scrollbar-width:thin] [scrollbar-color:rgba(148,163,184,0.45)_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300/70">
        {/* Restaurant card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#00B074]/[0.09] to-[#2D9CDB]/[0.07] p-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00B074] to-[#059669] text-white shadow-md shadow-[#00B074]/25">
            <UtensilsCrossed className="h-7 w-7" />
          </div>
          <h3 className="mt-3 text-base font-extrabold text-[#464255]">
            {restaurant.name}
          </h3>
          <div className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#464255]/70">
            <span className="inline-flex items-center gap-0.5 text-amber-500">
              <Star className="h-3.5 w-3.5 fill-current" />
              {restaurant.rating}
            </span>
            <span>·</span>
            <span className="text-[#00B074]">Onlayn</span>
          </div>

          <div className="mt-3.5 space-y-2 border-t border-[#464255]/10 pt-3 text-left text-xs text-[#464255]/80">
            <div className="flex items-start gap-2">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00B074]" />
              <span>{restaurant.hours}</span>
            </div>
            <div className="flex items-start gap-2">
              <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00B074]" />
              <a
                href={`tel:${restaurant.phone.replace(/\s+/g, '')}`}
                className="font-semibold hover:text-[#00B074]"
              >
                {restaurant.phone}
              </a>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00B074]" />
              <span>{restaurant.address}</span>
            </div>
          </div>
        </div>

        {/* Active Order card */}
        {activeOrder && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#464255]/50">
                <ShoppingBag className="h-3.5 w-3.5 text-[#00B074]" />
                So&apos;nggi buyurtma
              </h4>
              <span className="rounded-full bg-[#F7C604]/25 px-2 py-0.5 text-[10px] font-bold text-[#8A6D00]">
                {statusMeta?.label}
              </span>
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-100 bg-[#F9FAFB] p-3.5">
              <div className="flex items-center justify-between text-xs">
                <strong className="text-sm font-extrabold text-[#464255]">
                  #{String(activeOrder.id).replace(/^#/, '')}
                </strong>
                <span className="inline-flex items-center gap-1 font-semibold text-[#464255]/55">
                  <Clock className="h-3.5 w-3.5" />
                  {activeOrder.eta || 'Tayyorlanmoqda'}
                </span>
              </div>

              {/* 5-step horizontal bar */}
              {activeOrder.status !== 'CANCELED' && (
                <div className="grid grid-cols-5 gap-1">
                  {ORDER_STEPS.map((step, i) => (
                    <span
                      key={step.key}
                      title={step.label}
                      className={`h-1.5 rounded-full transition-colors ${
                        i <= orderStepIndex ? 'bg-[#00B074]' : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
              )}

              {Array.isArray(activeOrder.items) && (
                <ul className="space-y-1 text-xs text-[#464255]/80">
                  {activeOrder.items.slice(0, 3).map((item, idx) => (
                    <li
                      key={item.name || idx}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="truncate">
                        <b className="text-[#464255]">
                          {item.qty || item.quantity || 1}×
                        </b>{' '}
                        {item.name}
                      </span>
                      <span className="shrink-0 font-semibold">
                        {formatCurrency(
                          (item.qty || item.quantity || 1) * (item.price || 0)
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-2 text-xs">
                <span className="font-medium text-[#464255]/60">Jami</span>
                <strong className="text-sm font-extrabold text-[#464255]">
                  {formatCurrency(orderTotal)}
                </strong>
              </div>

              <div className="flex flex-col gap-1.5">
                <Button
                  size="sm"
                  variant="secondary"
                  className="w-full"
                  onClick={() => onSendOrder(activeOrder)}
                >
                  <Send className="h-3.5 w-3.5" />
                  Buyurtmani chatga yuborish
                </Button>
                <Link
                  to="/orders"
                  className="inline-flex h-8 items-center justify-center rounded-lg text-xs font-semibold text-[#464255]/70 transition hover:bg-slate-200/50 hover:text-[#464255]"
                >
                  Barcha buyurtmalar
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Quick FAQ buttons */}
        <div className="space-y-2">
          <h4 className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#464255]/50">
            <HelpCircle className="h-3.5 w-3.5 text-[#00B074]" />
            Ko&apos;p so&apos;raladigan savollar
          </h4>
          <div className="space-y-1.5">
            {FAQ_ITEMS.map((item) => (
              <button
                key={item.q}
                type="button"
                onClick={() => onAskQuestion(item.a)}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-100 bg-[#F9FAFB] px-3 py-2.5 text-left text-xs font-semibold text-[#464255] transition hover:border-[#00B074]/40 hover:bg-[#00B074]/[0.06] hover:text-[#00B074] cursor-pointer"
              >
                <span className="truncate">{item.q}</span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-45" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  )
}
