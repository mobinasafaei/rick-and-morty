type PaginationItem = number | 'start-ellipsis' | 'end-ellipsis'

export function getPaginationItems(currentPage: number, totalPages: number): PaginationItem[] {
  if (totalPages <= 1) return []
  if (totalPages <= 6) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4))
  const end = start + 4
  const items: PaginationItem[] = []

  if (start > 1) items.push(1)
  if (start > 2) items.push('start-ellipsis')
  for (let page = start; page <= end; page++) items.push(page)
  if (end < totalPages - 1) items.push('end-ellipsis')
  if (end < totalPages) items.push(totalPages)

  return items
}
