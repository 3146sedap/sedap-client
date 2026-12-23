import { Link } from 'react-router-dom'
import { ArrowLeft, Construction } from 'lucide-react'
import { Button, Card } from './ui'

export default function PageStub({ title, description, path }) {
  return (
    <Card className="mx-auto max-w-xl py-10 text-center space-y-4">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00B074]/12 text-[#00B074]">
        <Construction className="h-6 w-6" />
      </div>
      <div className="space-y-1">
        <h1 className="text-xl font-bold text-[#464255]">{title}</h1>
        <p className="text-sm text-[#464255]/70">{description}</p>
        {path && (
          <p className="text-xs font-mono text-[#2D9CDB]">{path}</p>
        )}
      </div>
      <div>
        <Link to="/">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Bosh sahifaga qaytish
          </Button>
        </Link>
      </div>
    </Card>
  )
}
