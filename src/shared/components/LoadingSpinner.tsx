import { Loader2 } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

interface LoadingSpinnerProps {
  className?: string
  label?: string
  fullPage?: boolean
}

export function LoadingSpinner({ className, label, fullPage }: LoadingSpinnerProps) {
  const content = (
    <div className={cn('flex items-center justify-center gap-2 text-muted-foreground', className)}>
      <Loader2 className="h-5 w-5 animate-spin" />
      {label && <span className="text-sm">{label}</span>}
    </div>
  )

  if (fullPage) {
    return <div className="flex min-h-[50vh] w-full items-center justify-center">{content}</div>
  }

  return content
}
