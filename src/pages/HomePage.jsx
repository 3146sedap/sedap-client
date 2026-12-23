import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles, Utensils } from 'lucide-react'
import FoodCard from '../components/FoodCard'
import { Button, Card, EmptyState, ErrorState, LoadingState } from '../components/ui'
import homeData from '../data/home.json'
import { useApi } from '../hooks/useApi'

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState(null)

  const { data, loading, error, refetch } = useApi(
    async () => homeData,
    []
  )

  const categories = data?.categories || []
  const foods = (data?.foods || []).slice(0, 4)
  const visibleFoods = selectedCategory
    ? foods.filter((food) => food.categoryId === selectedCategory)
    : foods

  return (
    <div className="space-y-8">
      <Card className="bg-gradient-to-r from-[#00B074] to-[#009662] text-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5" />
              Tez va issiq yetkazib berish
            </span>
            <h1 className="text-2xl font-extrabold sm:text-3xl">
              Sevimli taomlaringizni bir necha bosishda buyurtma qiling
            </h1>
            <p className="text-sm text-white/85">
              Yangi tayyorlangan milliy va yevropa taomlari to'g'ridan-to'g'ri uyingizga.
            </p>
            <div className="pt-1">
              <Link to="/menu">
                <Button variant="outline" className="border-white bg-white text-[#00B074] hover:bg-white/90">
                  Menyuni ko'rish
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Card>

      {loading ? (
        <LoadingState message="Bosh sahifa yuklanmoqda..." />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : (
        <>
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#464255]">Turkumlar</h2>
              {selectedCategory && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  className="text-xs font-semibold text-[#00B074] hover:underline cursor-pointer"
                >
                  Barchasini ko'rsatish
                </button>
              )}
            </div>

            {categories.length === 0 ? (
              <EmptyState title="Turkumlar topilmadi" />
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {categories.map((cat) => {
                  const active = selectedCategory === cat.id
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() =>
                        setSelectedCategory((prev) => (prev === cat.id ? null : cat.id))
                      }
                      className={`flex flex-col items-start rounded-2xl p-4 text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#00B074] text-white shadow-sm shadow-[#00B074]/25'
                          : 'bg-white text-[#464255] hover:bg-white/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)]'
                      }`}
                    >
                      <span
                        className={`mb-2 flex h-9 w-9 items-center justify-center rounded-xl ${
                          active ? 'bg-white/20 text-white' : 'bg-[#00B074]/12 text-[#00B074]'
                        }`}
                      >
                        <Utensils className="h-4 w-4" />
                      </span>
                      <span className="text-sm font-bold">{cat.name}</span>
                      <span
                        className={`text-xs ${
                          active ? 'text-white/80' : 'text-[#464255]/60'
                        }`}
                      >
                        {cat.count} ta taom
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#464255]">Mashhur taomlar</h2>
              <Link
                to="/menu"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#00B074] hover:underline"
              >
                Barcha menyu
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {visibleFoods.length === 0 ? (
              <EmptyState
                title="Bu turkumda taom topilmadi"
                message="Boshqa turkumni tanlang yoki menyuni ko'ring."
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {visibleFoods.map((food) => (
                  <FoodCard key={food.id} food={food} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
