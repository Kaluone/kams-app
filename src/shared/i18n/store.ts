import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Language = 'sw' | 'en'

interface LanguageState {
  language: Language
  setLanguage: (language: Language) => void
  toggle: () => void
}

export const useLanguage = create<LanguageState>()(
  persist(
    (set, get) => ({
      language: 'sw',
      setLanguage: (language) => set({ language }),
      toggle: () => set({ language: get().language === 'sw' ? 'en' : 'sw' }),
    }),
    { name: 'kams-language' }
  )
)
