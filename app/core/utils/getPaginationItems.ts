type PaginationItem = number | 'start-ellipsis' | 'end-ellipsis'

export function getPaginationItems(currentPage: number, totalPages: number): PaginationItem[] {
  if (totalPages <= 1) return []
  if (totalPages <= 6) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  // First and last already have dedicated buttons. Keep adjacent pages visible.
  const start = currentPage <= 4 ? 1 : currentPage >= totalPages - 3 ? totalPages - 4 : currentPage - 1
  const end = start === 1 ? 5 : currentPage >= totalPages - 3 ? totalPages : start + 3
  const items: PaginationItem[] = []
  if (start > 1) items.push('start-ellipsis')
  for (let page = start; page <= end; page++) items.push(page)
  if (end < totalPages) items.push('end-ellipsis')
  return items
}
