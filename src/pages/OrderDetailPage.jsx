import { useParams } from 'react-router-dom'
import PageStub from '../components/PageStub'

export default function OrderDetailPage() {
  const { id } = useParams()
  return (
    <PageStub
      title={`Buyurtma #${id}`}
      description="Bosqichlar, kuryer, bekor qilish va sharh qoldirish"
      path="src/pages/OrderDetailPage.jsx"
    />
  )
}
