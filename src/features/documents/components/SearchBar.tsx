import { Search } from 'lucide-react'
import { Input } from '@/shared/components/ui/input'
import { useTranslation } from '@/shared/i18n/useTranslation'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function SearchBar({ value, onChange, placeholder }: SearchBarProps) {
  const { t } = useTranslation()
  return (
    <div className="relative w-full sm:max-w-sm">
      <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder ?? t('documents.searchPlaceholder')} className="pl-8" />
    </div>
  )
}
