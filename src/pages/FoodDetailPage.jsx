import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Clock,
  Flame,
  Heart,
  MessageSquareReply,
  ShoppingCart,
  Star,
  Users,
  UtensilsCrossed,
} from 'lucide-react'
import Quantity from '../components/Quantity'
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import homeData from '../data/home.json'
import { useApi } from '../hooks/useApi'
import { ApiError, api } from '../lib/api'
import { formatCurrency, formatDate } from '../lib/format'

function findFallbackFood(id) {
  const numericId = Number(id)
  return (homeData?.foods || []).find((item) => item.id === numericId) || null
}

async function fetchFoodById(id) {
  try {
    return await api.get(`/foods/${encodeURIComponent(id)}`)
  } catch (err) {
    // Fallback to temporary home.json items only while /api/foods is not yet merged on backend
    if (
      err instanceof ApiError &&
      err.status === 404 &&
      String(err.message).startsWith('Route not found')
    ) {
      const fallback = findFallbackFood(id)
      if (fallback) {
        return { ...fallback, isFallback: true }
      }
      return null
    }
    if (err instanceof ApiError && err.status === 404) {
      return null
    }
    throw err
  }
}

async function fetchReviewsByFoodId(id) {
  try {
    return await api.get(`/reviews?foodId=${encodeURIComponent(id)}&limit=10`)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      return { items: [], total: 0, stats: { totalCount: 0, averageRating: 0, ratingCounts: {} } }
    }
    throw err
  }
}

function StarRating({ value = 0, size = 'sm' }) {
  const iconClass = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'
  const rounded = Math.round(Number(value) || 0)

  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`Baho: ${value} / 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${iconClass} ${
            star <= rounded
              ? 'fill-[#F7C604] text-[#F7C604]'
              : 'text-slate-200'
          }`}
        />
      ))}
    </div>
  )
}

export default function FoodDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated } = useAuth()
  const { items: cartItems, addItem } = useCart()

  const [imgErrorId, setImgErrorId] = useState(null)
  const [favoriteLoading, setFavoriteLoading] = useState(false)
  const [favoriteError, setFavoriteError] = useState('')
  const [favoriteOverride, setFavoriteOverride] = useState({ id: null, value: null })

  const {
    data: food,
    loading: foodLoading,
    error: foodError,
    refetch: refetchFood,
  } = useApi(() => fetchFoodById(id), [id])

  const {
    data: reviewsData,
    loading: reviewsLoading,
    error: reviewsError,
    refetch: refetchReviews,
  } = useApi(() => fetchReviewsByFoodId(id), [id])

  const { data: favoritesData } = useApi(
    async () => {
      if (!isAuthenticated) return null
      try {
        return await api.get('/favorites?limit=100')
      } catch {
        return null
      }
    },
    [id, isAuthenticated]
  )

  const derivedIsFavorite = Boolean(
    favoritesData?.items?.some((fav) => Number(fav.foodId) === Number(id))
  )
  const imgError = imgErrorId === String(id)
  const isFavorite =
    favoriteOverride.id === String(id) ? favoriteOverride.value : derivedIsFavorite

  const qty = cartItems[String(food?.id ?? id)] || 0
  const categoryName = food?.category?.name || food?.categoryName || ''
  const isAvailable = food?.isAvailable !== false
  const ingredientsList = String(food?.ingredients || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

  const reviews = reviewsData?.items || []
  const stats = reviewsData?.stats || {
    totalCount: reviews.length,
    averageRating: 0,
    ratingCounts: {},
  }

  async function handleToggleFavorite() {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } })
      return
    }

    setFavoriteLoading(true)
    setFavoriteError('')
    try {
      if (isFavorite) {
        await api.delete(`/favorites/${encodeURIComponent(id)}`)
        setFavoriteOverride({ id: String(id), value: false })
      } else {
        await api.post(`/favorites/${encodeURIComponent(id)}`, {})
        setFavoriteOverride({ id: String(id), value: true })
      }
    } catch (err) {
      setFavoriteError(err?.message || "Sevimlilarni yangilab bo'lmadi")
    } finally {
      setFavoriteLoading(false)
    }
  }

  if (foodLoading) {
    return (
      <div className="space-y-4">
        <Link
          to="/menu"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#464255]/75 hover:text-[#00B074]"
        >
          <ArrowLeft className="h-4 w-4" />
          Menyuga qaytish
        </Link>
        <Card>
          <LoadingState message="Taom ma'lumotlari yuklanmoqda..." />
        </Card>
      </div>
    )
  }

  if (foodError) {
    return (
      <div className="space-y-4">
        <Link
          to="/menu"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#464255]/75 hover:text-[#00B074]"
        >
          <ArrowLeft className="h-4 w-4" />
          Menyuga qaytish
        </Link>
        <Card>
          <ErrorState message={foodError} onRetry={refetchFood} />
        </Card>
      </div>
    )
  }

  if (!food) {
    return (
      <div className="space-y-4">
        <Link
          to="/menu"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#464255]/75 hover:text-[#00B074]"
        >
          <ArrowLeft className="h-4 w-4" />
          Menyuga qaytish
        </Link>
        <Card>
          <EmptyState
            title="Taom topilmadi"
            message="Bu taom o'chirilgan yoki havola noto'g'ri bo'lishi mumkin."
          />
          <div className="flex justify-center pb-4">
            <Link to="/menu">
              <Button variant="secondary" size="sm">
                Menyuni ko'rish
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/menu"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#464255]/75 transition-colors hover:text-[#00B074]"
        >
          <ArrowLeft className="h-4 w-4" />
          Menyuga qaytish
        </Link>

        {food.isFallback && (
          <span className="rounded-full bg-[#F7C604]/20 px-3 py-1 text-xs font-semibold text-[#464255]">
            Namuna ma'lumot
          </span>
        )}
      </div>

      {/* Main food card */}
      <Card className="p-5 sm:p-7">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[280px_1fr] md:items-center md:gap-8">
          {/* Round plate image */}
          <div className="flex flex-col items-center">
            <div className="relative h-56 w-56 overflow-hidden rounded-full border-8 border-[#F3F2F7] bg-[#F3F2F7] shadow-md sm:h-64 sm:w-64">
              {food.imageUrl && !imgError ? (
                <img
                  src={food.imageUrl}
                  alt={food.name}
                  onError={() => setImgErrorId(String(id))}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#00B074]">
                  <UtensilsCrossed className="h-10 w-10 opacity-70" />
                  <span className="text-3xl font-extrabold">
                    {food.name?.slice(0, 1) || 'S'}
                  </span>
                </div>
              )}
            </div>

            <span
              className={`mt-4 inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                isAvailable
                  ? 'bg-[#00B074]/12 text-[#00B074]'
                  : 'bg-[#FF5B5B]/12 text-[#FF5B5B]'
              }`}
            >
              {isAvailable ? 'Buyurtma uchun mavjud' : "Vaqtincha yo'q"}
            </span>
          </div>

          {/* Info & actions */}
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5">
                {categoryName && (
                  <span className="inline-flex rounded-full bg-[#00B074]/12 px-3 py-0.5 text-xs font-semibold text-[#00B074]">
                    {categoryName}
                  </span>
                )}
                <h1 className="text-2xl font-extrabold text-[#464255] sm:text-3xl">
                  {food.name}
                </h1>
              </div>

              <button
                type="button"
                onClick={handleToggleFavorite}
                disabled={favoriteLoading}
                aria-label={isFavorite ? 'Sevimlilardan olish' : "Sevimlilarga qo'shish"}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer disabled:opacity-60 ${
                  isFavorite
                    ? 'border-[#FF5B5B]/30 bg-[#FF5B5B]/10 text-[#FF5B5B]'
                    : 'border-slate-200 bg-white text-[#464255]/60 hover:border-[#FF5B5B]/40 hover:text-[#FF5B5B]'
                }`}
              >
                <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            </div>

            {favoriteError && (
              <p className="text-xs font-medium text-[#FF5B5B]">{favoriteError}</p>
            )}

            {/* Rating summary */}
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <StarRating value={stats.averageRating} size="md" />
              <span className="font-bold text-[#464255]">
                {stats.totalCount > 0 ? stats.averageRating.toFixed(1) : '—'}
              </span>
              <span className="text-[#464255]/60">
                ({stats.totalCount} ta sharh)
              </span>
            </div>

            {food.description && (
              <p className="text-sm leading-relaxed text-[#464255]/80">
                {food.description}
              </p>
            )}

            {/* Price */}
            <div className="pt-1">
              <p className="text-xs font-medium text-[#464255]/60">Narxi</p>
              <p className="text-2xl font-extrabold text-[#00B074] sm:text-3xl">
                {formatCurrency(food.price)}
              </p>
            </div>

            {/* Meta badges */}
            {(food.cookMinutes || food.servings || food.nutrition) && (
              <div className="flex flex-wrap gap-2.5 pt-1">
                {food.cookMinutes && (
                  <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#F3F2F7] px-3 py-2 text-xs font-semibold text-[#464255]">
                    <Clock className="h-4 w-4 text-[#00B074]" />
                    {food.cookMinutes} daqiqa
                  </div>
                )}
                {food.servings && (
                  <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#F3F2F7] px-3 py-2 text-xs font-semibold text-[#464255]">
                    <Users className="h-4 w-4 text-[#2D9CDB]" />
                    {food.servings} porsiya
                  </div>
                )}
                {food.nutrition && (
                  <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#F3F2F7] px-3 py-2 text-xs font-semibold text-[#464255]">
                    <Flame className="h-4 w-4 text-[#FF5B5B]" />
                    {food.nutrition}
                  </div>
                )}
              </div>
            )}

            {/* Cart controls */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {qty > 0 ? (
                <>
                  <Quantity
                    value={qty}
                    onDecrease={() => addItem(food.id, -1)}
                    onIncrease={() => addItem(food.id, 1)}
                  />
                  <Link to="/cart" className="w-full sm:w-auto">
                    <Button variant="primary" size="lg" className="w-full sm:w-auto">
                      <ShoppingCart className="h-4 w-4" />
                      Savatga o'tish · {formatCurrency(food.price * qty)}
                    </Button>
                  </Link>
                </>
              ) : (
                <Button
                  size="lg"
                  disabled={!isAvailable}
                  onClick={() => addItem(food.id, 1)}
                  className="w-full sm:w-auto"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {isAvailable ? "Savatga qo'shish" : "Vaqtincha mavjud emas"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Ingredients */}
      {(ingredientsList.length > 0 || food.nutrition) && (
        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-[#464255]">
            Tarkibi va ozuqa qiymati
          </h2>

          {ingredientsList.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {ingredientsList.map((ingredient) => (
                <span
                  key={ingredient}
                  className="rounded-xl bg-[#F3F2F7] px-3 py-1.5 text-xs font-semibold text-[#464255]"
                >
                  {ingredient}
                </span>
              ))}
            </div>
          )}

          {food.nutrition && (
            <p className="text-sm text-[#464255]/75">
              <span className="font-semibold text-[#464255]">Ozuqa qiymati:</span>{' '}
              {food.nutrition}
            </p>
          )}
        </Card>
      )}

      {/* Reviews */}
      <Card className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#464255]">
              Mijozlar sharhlari
            </h2>
            <p className="text-xs text-[#464255]/60">
              Yetkazib berilgan buyurtmalardan qoldirilgan fikrlar
            </p>
          </div>

          {stats.totalCount > 0 && (
            <div className="inline-flex items-center gap-2 rounded-xl bg-[#F3F2F7] px-3.5 py-2">
              <Star className="h-4 w-4 fill-[#F7C604] text-[#F7C604]" />
              <span className="text-sm font-extrabold text-[#464255]">
                {stats.averageRating.toFixed(1)}
              </span>
              <span className="text-xs text-[#464255]/60">
                / 5 ({stats.totalCount})
              </span>
            </div>
          )}
        </div>

        {reviewsLoading ? (
          <LoadingState message="Sharhlar yuklanmoqda..." />
        ) : reviewsError ? (
          <ErrorState message={reviewsError} onRetry={refetchReviews} />
        ) : reviews.length === 0 ? (
          <EmptyState
            title="Hali sharhlar yo'q"
            message="Bu taomga buyurtma berib, birinchi bo'lib fikr qoldiring."
          />
        ) : (
          <div className="space-y-5">
            {/* Rating breakdown */}
            <div className="grid grid-cols-1 gap-2 rounded-2xl bg-[#F3F2F7]/70 p-4 sm:grid-cols-2 sm:gap-x-6">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = stats.ratingCounts?.[star] || 0
                const percent =
                  stats.totalCount > 0 ? Math.round((count / stats.totalCount) * 100) : 0
                return (
                  <div key={star} className="flex items-center gap-2 text-xs">
                    <span className="w-8 font-semibold text-[#464255]">
                      {star} ★
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-white">
                      <div
                        className="h-full rounded-full bg-[#F7C604]"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="w-6 text-right text-[#464255]/65">
                      {count}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Review items */}
            <div className="space-y-4">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="rounded-2xl border border-slate-100 bg-white p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#00B074]/12 text-sm font-bold text-[#00B074]">
                        {review.user?.name?.slice(0, 1) || 'M'}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#464255]">
                          {review.user?.name || 'Mijoz'}
                        </p>
                        <p className="text-xs text-[#464255]/55">
                          {formatDate(review.createdAt)}
                        </p>
                      </div>
                    </div>

                    <StarRating value={review.rating} />
                  </div>

                  <p className="text-sm leading-relaxed text-[#464255]/85">
                    {review.text}
                  </p>

                  {review.reply && (
                    <div className="flex items-start gap-2 rounded-xl bg-[#00B074]/8 p-3 text-xs text-[#464255]">
                      <MessageSquareReply className="mt-0.5 h-4 w-4 shrink-0 text-[#00B074]" />
                      <div>
                        <span className="font-bold text-[#00B074]">
                          Restoran javobi:{' '}
                        </span>
                        {review.reply}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
