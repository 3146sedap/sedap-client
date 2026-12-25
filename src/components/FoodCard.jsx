import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { formatCurrency } from '../lib/format'
import Quantity from './Quantity'
import { Button, Card } from './ui'

export default function FoodCard({ food }) {
  const { items, addItem } = useCart()
  const qty = items[String(food.id)] || 0

  return (
    <Card className="flex flex-col items-center text-center transition-transform hover:-translate-y-0.5">
      <Link to={`/menu/${food.id}`} className="group flex flex-col items-center">
        <div className="mb-3 h-28 w-28 overflow-hidden rounded-full border-4 border-[#F3F2F7] bg-[#F3F2F7] shadow-sm">
          {food.imageUrl ? (
            <img
              src={food.imageUrl}
              alt={food.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-[#00B074]">
              {food.name?.slice(0, 1) || 'S'}
            </div>
          )}
        </div>

        <h3 className="text-base font-bold text-[#464255] group-hover:text-[#00B074] transition-colors">
          {food.name}
        </h3>
      </Link>

      {food.categoryName && (
        <span className="mt-1 text-xs font-medium text-[#464255]/60">
          {food.categoryName}
        </span>
      )}

      <p className="mt-2 text-base font-extrabold text-[#00B074]">
        {formatCurrency(food.price)}
      </p>

      <div className="mt-3 w-full flex justify-center">
        {qty > 0 ? (
          <Quantity
            value={qty}
            onDecrease={() => addItem(food.id, -1)}
            onIncrease={() => addItem(food.id, 1)}
          />
        ) : (
          <Button
            size="sm"
            variant="secondary"
            className="w-full"
            onClick={() => addItem(food.id, 1)}
          >
            <Plus className="h-4 w-4" />
            Savatga
          </Button>
        )}
      </div>
    </Card>
  )
}
