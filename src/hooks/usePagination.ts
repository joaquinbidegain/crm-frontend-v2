import { useState } from "react"

export function usePagination(initialPage = 0, initialSize = 20) {
  const [page, setPage] = useState(initialPage)
  const [size, setSize] = useState(initialSize)

  const reset = () => {
    setPage(0)
  }

  return {
    page,
    size,
    setPage,
    setSize,
    reset,
  }
}
