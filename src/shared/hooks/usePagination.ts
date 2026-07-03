import { useState } from 'react'
import { PAGE_SIZE } from '@/config/constants'

export function usePagination(initialPage = 1, pageSize = PAGE_SIZE) {
  const [page, setPage] = useState(initialPage)

  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  function reset() {
    setPage(1)
  }

  return { page, setPage, pageSize, from, to, reset }
}
