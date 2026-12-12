import { ChevronLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export function BackButton({ to = '/', label = 'もどる' }: { to?: string; label?: string }) {
  return (
    <Button asChild variant="secondary" className="w-full">
      <Link to={to}>
        <ChevronLeft aria-hidden />
        {label}
      </Link>
    </Button>
  )
}
