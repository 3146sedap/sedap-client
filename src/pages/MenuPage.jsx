import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, ShoppingBag, UtensilsCrossed } from 'lucide-react'
import FoodCard from '../components/FoodCard'
import MenuFilters from '../components/MenuFilters'
import { Button, Card, EmptyState, ErrorState, LoadingState } from '../components/ui'
import { useCart } from '../context/CartContext'
import menuData from '../data/menu.json'
import { useApi } from '../hooks/useApi'
import { ApiError, api } from '../lib/api'

const ITEMS_PER_PAGE = 8

function normalizeFood(food) {
  return {
    ...food,
    categoryName: food.categoryName || food.category?.name || '',
  }
}

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCatParam = Number(searchParams.get('categoryId'))
  const [selectedCategory, setSelectedCategory] = useState(
    Number.isInteger(initialCatParam) && initialCatParam > 0 ? initialCatParam : null
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('default')
  const [currentPage, setCurrentPage] = useState(1)

  const { totalCount } = useCart()

  const { data, loading, error, refetch } = useApi(async () => {
    try {
      const [catsRes, foodsRes] = await Promise.all([
        api.get('/categories'),
        api.get('/foods?limit=100'),
      ])

      const categories = Array.isArray(catsRes) ? catsRes : catsRes?.items || []
      const rawFoods = Array.isArray(foodsRes) ? foodsRes : foodsRes?.items || []

      return {
        categories,
        foods: rawFoods.map(normalizeFood),
        isFallback: false,
      }
    } catch (err) {
      if (err instanceof ApiError) throw err
      // Backend hali ishga tushirilmagan bo'lsa vaqtinchalik JSON dan foydalanamiz
      return {
        categories: menuData.categories,
        foods: menuData.foods.map(normalizeFood),
        isFallback: true,
      }
    }
  }, [])

  const categories = useMemo(() => data?.categories || [], [data])
  const foods = useMemo(() => data?.foods || [], [data])

  const filteredFoods = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const filtered = foods.filter((food) => {
      if (food.isAvailable === false) return false
      if (selectedCategory !== null && food.categoryId !== selectedCategory) {
        return false
      }
      if (query) {
        const haystack = `${food.name || ''} ${food.description || ''} ${
          food.categoryName || ''
        }`.toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })

    if (sortBy === 'price_asc') {
      return [...filtered].sort((a, b) => a.price - b.price)
    }
    if (sortBy === 'price_desc') {
      return [...filtered].sort((a, b) => b.price - a.price)
    }
    if (sortBy === 'name_asc') {
      return [...filtered].sort((a, b) => a.name.localeCompare(b.name))
    }
    return filtered
  }, [foods, selectedCategory, searchQuery, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredFoods.length / ITEMS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)

  const paginatedFoods = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE
    return filteredFoods.slice(start, start + ITEMS_PER_PAGE)
  }, [filteredFoods, safePage])

  const handleSelectCategory = (categoryId) => {
    setSelectedCategory(categoryId)
    setCurrentPage(1)
    if (categoryId) {
      setSearchParams({ categoryId: String(categoryId) }, { replace: true })
    } else {
      setSearchParams({}, { replace: true })
    }
  }

  const handleSearchChange = (value) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }

  const handleSortChange = (value) => {
    setSortBy(value)
    setCurrentPage(1)
  }

  const resetFilters = () => {
    handleSelectCategory(null)
    setSearchQuery('')
    setSortBy('default')
    setCurrentPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#00B074]/12 text-[#00B074]">
            <UtensilsCrossed className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#464255]">Menyu</h1>
            <p className="text-xs sm:text-sm text-[#464255]/65">
              Mazali taomlarni tanlang va savatga qo'shing
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {data?.isFallback && (
            <span className="rounded-lg bg-[#F7C604]/20 px-2.5 py-1 text-xs font-semibold text-[#8A6D00]">
              Demo menyu (JSON)
            </span>
          )}
          {totalCount > 0 && (
            <Link to="/cart">
              <Button size="sm" variant="primary">
                <ShoppingBag className="h-4 w-4" />
                Savat ({totalCount})
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* 1. Yuklanmoqda holati */}
      {loading && (
        <Card>
          <LoadingState message="Menyu yuklanmoqda..." />
        </Card>
      )}

      {/* 2. Xato va qayta urinish holati */}
      {!loading && error && (
        <Card>
          <ErrorState message={error} onRetry={refetch} />
        </Card>
      )}

      {/* 3. Butunlay bo'sh holat */}
      {!loading && !error && foods.length === 0 && (
        <Card>
          <EmptyState
            title="Menyu hozircha bo'sh"
            message="Tez orada yangi taomlar qo'shiladi."
          />
        </Card>
      )}

      {/* 4. Ma'lumot bor holati */}
      {!loading && !error && foods.length > 0 && (
        <>
          <MenuFilters
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={handleSelectCategory}
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            sortBy={sortBy}
            onSortChange={handleSortChange}
            totalCount={filteredFoods.length}
          />

          {paginatedFoods.length === 0 ? (
            <Card className="text-center">
              <EmptyState
                title="Mos taom topilmadi"
                message="Boshqa so'z bilan qidirib ko'ring yoki turkum filtrini tozalang."
              />
              <Button
                size="sm"
                variant="primary"
                className="mb-4"
                onClick={resetFilters}
              >
                Barcha taomlarni ko'rsatish
              </Button>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {paginatedFoods.map((food) => (
                  <FoodCard key={food.id} food={food} />
                ))}
              </div>

              {totalPages > 1 && (
                <Card className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <p className="text-xs font-medium text-[#464255]/65">
                    Sahifa {safePage} / {totalPages}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={safePage <= 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      aria-label="Oldingi sahifa"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    {Array.from({ length: totalPages }, (_, idx) => {
                      const pageNum = idx + 1
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => setCurrentPage(pageNum)}
                          className={`h-8 min-w-8 rounded-lg px-2.5 text-xs font-bold transition-colors cursor-pointer ${
                            safePage === pageNum
                              ? 'bg-[#00B074] text-white'
                              : 'text-[#464255] hover:bg-slate-100'
                          }`}
                        >
                          {pageNum}
                        </button>
                      )
                    })}
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={safePage >= totalPages}
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                      aria-label="Keyingi sahifa"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </Card>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}
