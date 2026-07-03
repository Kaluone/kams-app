import { Moon, Sun } from 'lucide-react'
import { useThemeStore } from '@/shared/theme/useTheme'
import { cn } from '@/shared/lib/utils'

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useThemeStore((s) => s.theme)
  const setTheme = useThemeStore((s) => s.setTheme)

  return (
    <div className={cn('flex overflow-hidden rounded-md border border-border', className)}>
      <button
        type="button"
        onClick={() => setTheme('light')}
        aria-label="Light mode"
        className={cn(
          'flex items-center gap-1 px-2 py-0.5 text-xs font-medium transition-colors',
          theme === 'light' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-accent'
        )}
      >
        <Sun className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => setTheme('dark')}
        aria-label="Dark mode"
        className={cn(
          'flex items-center gap-1 px-2 py-0.5 text-xs font-medium transition-colors',
          theme === 'dark' ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground hover:bg-accent'
        )}
      >
        <Moon className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
