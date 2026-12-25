import { useParams } from 'react-router-dom'
import PageStub from '../components/PageStub'

export default function FoodDetailPage() {
  const { id } = useParams()
  return (
    <PageStub
      title={`Taom #${id}`}
      description="Rasm, tarkibi, narxi, sharhlar va savatga qo'shish"
      path="src/pages/FoodDetailPage.jsx"
    />
  )
}
