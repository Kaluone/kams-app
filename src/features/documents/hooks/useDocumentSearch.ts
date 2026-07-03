import { useState } from 'react'
import { useDebounce } from '@/shared/hooks/useDebounce'

export function useDocumentSearch() {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  return { search, setSearch, debouncedSearch }
}
