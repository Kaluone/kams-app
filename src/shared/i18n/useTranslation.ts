import { useCallback } from 'react'
import { useLanguage } from '@/shared/i18n/store'
import { sw } from '@/shared/i18n/dictionaries/sw'
import { en } from '@/shared/i18n/dictionaries/en'

const dictionaries = { sw, en }

function resolve(obj: unknown, path: string): string | undefined {
  return path.split('.').reduce<unknown>((acc, part) => {
    if (acc && typeof acc === 'object' && part in acc) {
      return (acc as Record<string, unknown>)[part]
    }
    return undefined
  }, obj) as string | undefined
}

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? `{${key}}`))
}

export function useTranslation() {
  const language = useLanguage((s) => s.language)

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>): string => {
      const value = resolve(dictionaries[language], key) ?? resolve(dictionaries.sw, key)
      if (typeof value !== 'string') return key
      return interpolate(value, vars)
    },
    [language]
  )

  return { t, language }
}
