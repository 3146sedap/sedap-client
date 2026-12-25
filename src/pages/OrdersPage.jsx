import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Banknote,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  MapPin,
  RefreshCw,
  ShoppingBag,
  UtensilsCrossed,
} from 'lucide-react'
import { Button, Card, EmptyState, ErrorState, LoadingState } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { api } from '../lib/api'
import {
  STATUS_META,
  formatCurrency,
  formatDateTime,
  getStatusMeta,
} from '../lib/format'

const LIMIT = 10

const FILTER_TABS = [
  { key: 'ALL', label: 'Barchasi' },
  { key: 'NEW', label: STATUS_META.NEW.label },
  { key: 'ACCEPTED', label: STATUS_META.ACCEPTED.label },
  { key: 'COOKING', label: STATUS_META.COOKING.label },
  { key: 'ON_DELIVERY', label: STATUS_META.ON_DELIVERY.label },
  { key: 'DELIVERED', label: STATUS_META.DELIVERED.label },
  { key: 'CANCELED', label: STATUS_META.CANCELED.label },
]

const TONE_CLASSES = {
  info: 'bg-[#2D9CDB]/12 text-[#2D9CDB]',
  primary: 'bg-[#00B074]/12 text-[#00B074]',
  warning: 'bg-[#F7C604]/20 text-[#9A7A00]',
  success: 'bg-[#00B074]/15 text-[#008C5C]',
  danger: 'bg-[#FF5B5B]/12 text-[#E14949]',
  neutral: 'bg-slate-100 text-[#464255]/80',
}

function getPaymentLabel(method) {
  if (method === 'CARD') {
    return { label: 'Karta (kuryerga)', Icon: CreditCard }
  }
  return { label: 'Naqd (kuryerga)', Icon: Banknote }
}

function OrderStatusBadge({ status }) {
  const meta = getStatusMeta(status)
  const toneClass = TONE_CLASSES[meta.tone] || TONE_CLASSES.neutral
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${toneClass}`}
    >
      {meta.label}
    </span>
  )
}

function OrderItemsPreview({ items }) {
  if (!Array.isArray(items) || items.length === 0) {
    return (
      <p className="text-xs text-[#464255]/55">Buyurtma tarkibi ko'rsatilmagan</p>
    )
  }

  const visible = items.slice(0, 3)
  const hiddenCount = items.length - visible.length

  return (
    <div className="space-y-1">
      <p className="text-sm text-[#464255]/90">
        {visible.map((item, idx) => (
          <span key={item.id ?? `${item.name}-${idx}`}>
            {idx > 0 && <span className="text-[#464255]/35"> · </span>}
            <span className="font-medium">{item.name}</span>
            <span className="text-[#464255]/60"> ×{item.quantity}</span>
          </span>
        ))}
      </p>
      {hiddenCount > 0 && (
        <p className="text-xs font-medium text-[#464255]/55">
          yana {hiddenCount} ta taom
        </p>
      )}
    </div>
  )
}

export default function OrdersPage() {
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [page, setPage] = useState(1)

  const { data, loading, error, refetch } = useApi(
    () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(LIMIT),
      })
      if (statusFilter !== 'ALL') {
        params.set('status', statusFilter)
      }
      return api.get(`/orders/my?${params.toString()}`)
    },
    [statusFilter, page]
  )

  const orders = Array.isArray(data?.items) ? data.items : []
  const total = Number(data?.total) || 0
  const limit = Number(data?.limit) || LIMIT
  const totalPages = Math.max(1, Math.ceil(total / limit))

  function handleSelectStatus(nextStatus) {
    setStatusFilter(nextStatus)
    setPage(1)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#464255]">
            Buyurtmalarim
          </h1>
          <p className="text-sm text-[#464255]/65">
            {total > 0
              ? `Jami ${total} ta buyurtma`
              : "Buyurtmalaringiz ro'yxati va joriy holati"}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={loading}
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Yangilash
        </Button>
      </div>

      <div
        role="tablist"
        aria-label="Buyurtma holati bo'yicha filtr"
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {FILTER_TABS.map((tab) => {
          const active = statusFilter === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectStatus(tab.key)}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                active
                  ? 'bg-[#00B074] text-white shadow-sm shadow-[#00B074]/25'
                  : 'bg-white text-[#464255]/80 hover:bg-slate-50 shadow-[0_2px_12px_rgba(0,0,0,0.03)]'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {loading && !data ? (
        <Card>
          <LoadingState message="Buyurtmalar yuklanmoqda..." />
        </Card>
      ) : error ? (
        <Card>
          <ErrorState message={error} onRetry={() => refetch()} />
        </Card>
      ) : orders.length === 0 ? (
        <Card>
          <EmptyState
            title={
              statusFilter === 'ALL'
                ? "Sizda hali buyurtmalar yo'q"
                : 'Bu holatda buyurtma topilmadi'
            }
            message={
              statusFilter === 'ALL'
                ? "Menyudan taom tanlab, birinchi buyurtmangizni rasmiylashtiring."
                : "Boshqa holatni tanlang yoki barcha buyurtmalarni ko'ring."
            }
          />
          <div className="flex justify-center pb-4">
            {statusFilter === 'ALL' ? (
              <Link to="/menu">
                <Button>
                  <UtensilsCrossed className="h-4 w-4" />
                  Menyuga o'tish
                </Button>
              </Link>
            ) : (
              <Button variant="outline" onClick={() => handleSelectStatus('ALL')}>
                Barcha buyurtmalarni ko'rish
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const { label: paymentLabel, Icon: PaymentIcon } = getPaymentLabel(
              order.paymentMethod
            )
            return (
              <Link
                key={order.id}
                to={`/orders/${order.id}`}
                className="block group"
              >
                <Card className="p-4 sm:p-5 transition-all group-hover:shadow-[0_6px_24px_rgba(0,0,0,0.06)] group-hover:-translate-y-0.5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#00B074]/12 text-[#00B074]">
                        <ShoppingBag className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-extrabold text-[#464255] sm:text-base">
                          Buyurtma #{order.id}
                        </p>
                        <p className="text-xs text-[#464255]/55">
                          {formatDateTime(order.createdAt)}
                        </p>
                      </div>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>

                  <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-3">
                    <OrderItemsPreview items={order.items} />

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#464255]/65">
                      {order.address && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#00B074]" />
                          <span className="line-clamp-1">{order.address}</span>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <PaymentIcon className="h-3.5 w-3.5 shrink-0 text-[#464255]/50" />
                        {paymentLabel}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                    <div>
                      <span className="text-xs text-[#464255]/55">Jami: </span>
                      <span className="text-base font-extrabold text-[#00B074]">
                        {formatCurrency(order.total)}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#464255]/75 transition-colors group-hover:text-[#00B074] sm:text-sm">
                      Kuzatish
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  </div>
                </Card>
              </Link>
            )
          })}

          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-3 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                disabled={page <= 1 || loading}
              >
                <ChevronLeft className="h-4 w-4" />
                Oldingi
              </Button>
              <span className="text-xs font-semibold text-[#464255]/70 sm:text-sm">
                Sahifa {page} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={page >= totalPages || loading}
              >
                Keyingi
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
