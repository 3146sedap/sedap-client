import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const CART_STORAGE_KEY = 'sedap_cart'
const CartContext = createContext(null)

function readStoredCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    return parsed
  } catch {
    return {}
  }
}

export function CartProvider({ children }) {
  // Rule #1: localStorage stores only { [foodId]: quantity }
  const [items, setItems] = useState(() => readStoredCart())

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const addItem = useCallback((foodId, delta = 1) => {
    const key = String(foodId)
    setItems((prev) => {
      const nextQty = (Number(prev[key]) || 0) + delta
      if (nextQty <= 0) {
        const copy = { ...prev }
        delete copy[key]
        return copy
      }
      return { ...prev, [key]: nextQty }
    })
  }, [])

  const setQuantity = useCallback((foodId, quantity) => {
    const key = String(foodId)
    const qty = Math.floor(Number(quantity) || 0)
    setItems((prev) => {
      if (qty <= 0) {
        const copy = { ...prev }
        delete copy[key]
        return copy
      }
      return { ...prev, [key]: qty }
    })
  }, [])

  const removeItem = useCallback((foodId) => {
    const key = String(foodId)
    setItems((prev) => {
      const copy = { ...prev }
      delete copy[key]
      return copy
    })
  }, [])

  const clearCart = useCallback(() => {
    setItems({})
  }, [])

  const totalCount = useMemo(
    () => Object.values(items).reduce((sum, qty) => sum + (Number(qty) || 0), 0),
    [items]
  )

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        addItem,
        setQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart CartProvider ichida ishlatilishi kerak')
  return ctx
}
