import { useMemo } from 'react'
import { useCart } from '../context/CartContext'
import homeData from '../data/home.json'

export function useCartFoods() {
  const { items } = useCart()

  return useMemo(() => {
    const foodMap = new Map(homeData.foods.map((f) => [String(f.id), f]))
    return Object.entries(items)
      .map(([foodId, quantity]) => {
        const food = foodMap.get(foodId)
        return food ? { ...food, quantity } : null
      })
      .filter(Boolean)
  }, [items])
}
