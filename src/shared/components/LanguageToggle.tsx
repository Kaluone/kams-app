import { Languages } from 'lucide-react'
import { useLanguage } from '@/shared/i18n/store'
import { cn } from '@/shared/lib/utils'

export function LanguageToggle({ className }: { className?: string }) {
  const language = useLanguage((s) => s.language)
  const setLanguage = useLanguage((s) => s.setLanguage)

  return (
    <div className={cn('flex items-center gap-1', className)}>
      <Languages className="h-4 w-4 shrink-0 text-muted-foreground" />
      <div className="flex overflow-hidden rounded-md border border-border">
        <button
          type="button"
          onClick={() => setLanguage('sw')}
          className={cn(
            'px-2 py-0.5 text-xs font-medium transition-colors',
            language === 'sw' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-accent'
          )}
        >
          SW
        </button>
        <button
          type="button"
          onClick={() => setLanguage('en')}
          className={cn(
            'px-2 py-0.5 text-xs font-medium transition-colors',
            language === 'en' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-accent'
          )}
        >
          EN
        </button>
      </div>
    </div>
  )
}
