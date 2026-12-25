import { ArrowLeft, ArrowRight, ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Quantity from '../components/Quantity'
import { Button, Card, EmptyState, ErrorState, LoadingState } from '../components/ui'
import { useCart } from '../context/CartContext'
import { useCartFoods } from '../hooks/useCartFoods'
import { formatCurrency } from '../lib/format'

export default function CartPage() {
  const { addItem, removeItem, clearCart } = useCart()
  const {
    cartItems,
    itemsTotal,
    deliveryFee,
    total,
    loading,
    error,
    refetch,
  } = useCartFoods()

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#464255]">Savat</h1>
          <p className="text-sm text-[#464255]/65">
            Taomlar sonini o'zgartiring yoki buyurtmani rasmiylashtiring
          </p>
        </div>

        {cartItems.length > 0 && (
          <Button variant="outline" size="sm" onClick={clearCart}>
            <Trash2 className="h-4 w-4 text-[#FF5B5B]" />
            Savatni tozalash
          </Button>
        )}
      </div>

      {loading ? (
        <Card>
          <LoadingState message="Savat yuklanmoqda..." />
        </Card>
      ) : error ? (
        <Card>
          <ErrorState message={error} onRetry={refetch} />
        </Card>
      ) : cartItems.length === 0 ? (
        <Card className="py-10">
          <EmptyState
            title="Savatingiz hozircha bo'sh"
            message="Bosh sahifa yoki menyudan yoqtirgan taomlaringizni qo'shing."
          />
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <Link to="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4" />
                Bosh sahifa
              </Button>
            </Link>
            <Link to="/menu">
              <Button size="sm">
                <ShoppingBag className="h-4 w-4" />
                Menyuga o'tish
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {cartItems.map((item) => (
              <Card key={item.id} className="p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3.5">
                    <Link
                      to={`/menu/${item.id}`}
                      className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#F3F2F7] bg-[#F3F2F7]"
                    >
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-lg font-bold text-[#00B074]">
                          {item.name?.slice(0, 1) || 'S'}
                        </div>
                      )}
                    </Link>

                    <div className="min-w-0">
                      <Link
                        to={`/menu/${item.id}`}
                        className="block truncate text-base font-bold text-[#464255] hover:text-[#00B074]"
                      >
                        {item.name}
                      </Link>
                      {item.categoryName && (
                        <p className="text-xs text-[#464255]/60">{item.categoryName}</p>
                      )}
                      <p className="mt-1 text-sm font-semibold text-[#00B074]">
                        {formatCurrency(item.price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <Quantity
                      value={item.quantity}
                      min={1}
                      onDecrease={() => addItem(item.id, -1)}
                      onIncrease={() => addItem(item.id, 1)}
                    />

                    <div className="min-w-[95px] text-right">
                      <p className="text-sm font-extrabold text-[#464255]">
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`${item.name} ni o'chirish`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#FF5B5B] hover:bg-[#FF5B5B]/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Card className="h-fit space-y-4">
            <h2 className="text-lg font-bold text-[#464255]">Buyurtma xulosasi</h2>

            <div className="space-y-2.5 border-b border-slate-100 pb-4 text-sm">
              <div className="flex items-center justify-between text-[#464255]/75">
                <span>Taomlar summasi</span>
                <span className="font-semibold text-[#464255]">
                  {formatCurrency(itemsTotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#464255]/75">
                <span>Yetkazib berish</span>
                <span className="font-semibold text-[#464255]">
                  {formatCurrency(deliveryFee)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-base font-extrabold text-[#464255]">
              <span>Jami (taxminiy)</span>
              <span className="text-[#00B074]">{formatCurrency(total)}</span>
            </div>

            <p className="text-xs text-[#464255]/60">
              Yakuniy summa buyurtma rasmiylashtirilganda serverda hisoblanadi.
            </p>

            <Link to="/checkout" className="block">
              <Button className="w-full">
                Rasmiylashtirish
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </Card>
        </div>
      )}
    </div>
  )
}
