import { useMemo } from 'react'
import { useCart } from '../context/CartContext'
import homeData from '../data/home.json'
import { api } from '../lib/api'
import { useApi } from './useApi'

const DEFAULT_DELIVERY_FEE = 12000

async function loadCatalogAndConfig() {
  let foods = homeData.foods
  let deliveryFee = DEFAULT_DELIVERY_FEE

  try {
    const res = await api.get('/foods?limit=100')
    if (Array.isArray(res?.items) && res.items.length > 0) {
      foods = res.items
    }
  } catch {
    // Backend tayyor bo'lmaguncha JSON ma'lumotidan foydalanamiz
  }

  try {
    const cfg = await api.get('/config')
    if (typeof cfg?.deliveryFee === 'number') {
      deliveryFee = cfg.deliveryFee
    }
  } catch {
    // Standart yetkazib berish narxi
  }

  return { foods, deliveryFee }
}

export function useCartFoods() {
  const { items } = useCart()
  const { data, loading, error, refetch } = useApi(loadCatalogAndConfig, [])

  const cartItems = useMemo(() => {
    const catalog = data?.foods || homeData.foods
    const foodMap = new Map(catalog.map((f) => [String(f.id), f]))
    return Object.entries(items)
      .map(([foodId, quantity]) => {
        const food = foodMap.get(foodId)
        return food ? { ...food, quantity } : null
      })
      .filter(Boolean)
  }, [data?.foods, items])

  const itemsTotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
        0
      ),
    [cartItems]
  )

  const deliveryFee = cartItems.length > 0 ? (data?.deliveryFee ?? DEFAULT_DELIVERY_FEE) : 0
  const total = itemsTotal + deliveryFee

  return {
    cartItems,
    itemsTotal,
    deliveryFee,
    total,
    loading,
    error,
    refetch,
  }
}
