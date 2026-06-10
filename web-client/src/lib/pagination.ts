export type PaginationItem = { type: 'page'; page: number } | { type: 'ellipsis'; key: string };

/** 현재 페이지가 속한 5개 블록 + (필요 시) … + 마지막 페이지 */
export function buildPaginationItems(current: number, total: number, blockSize = 5): PaginationItem[] {
  const safeTotal = Math.max(1, total);
  const safeCurrent = Math.min(Math.max(1, current), safeTotal);

  if (safeTotal <= blockSize) {
    return Array.from({ length: safeTotal }, (_, i) => ({ type: 'page' as const, page: i + 1 }));
  }

  const blockStart = Math.floor((safeCurrent - 1) / blockSize) * blockSize + 1;
  const blockEnd = Math.min(blockStart + blockSize - 1, safeTotal);
  const items: PaginationItem[] = [];

  for (let page = blockStart; page <= blockEnd; page += 1) {
    items.push({ type: 'page', page });
  }

  if (blockEnd < safeTotal) {
    items.push({ type: 'ellipsis', key: 'tail' });
    items.push({ type: 'page', page: safeTotal });
  }

  return items;
}
