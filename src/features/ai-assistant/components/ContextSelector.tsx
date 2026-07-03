import { cn } from '@/shared/lib/utils'
import { QUICK_ACTIONS, type QuickActionId } from '@/features/ai-assistant/services/aiService'
import { useTranslation } from '@/shared/i18n/useTranslation'

interface ContextSelectorProps {
  selected: QuickActionId
  onSelect: (id: QuickActionId) => void
}

const LABEL_KEYS: Record<QuickActionId, string> = {
  letter: 'ai.actionLetter',
  minutes: 'ai.actionMinutes',
  translate: 'ai.actionTranslate',
  report: 'ai.actionReport',
  free: 'ai.actionFree',
}

export function ContextSelector({ selected, onSelect }: ContextSelectorProps) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-wrap gap-2">
      {QUICK_ACTIONS.map((action) => (
        <button
          key={action.id}
          type="button"
          onClick={() => onSelect(action.id)}
          className={cn(
            'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
            selected === action.id
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-background text-muted-foreground hover:bg-accent'
          )}
        >
          {t(LABEL_KEYS[action.id])}
        </button>
      ))}
    </div>
  )
}
