export function parsePressListPage(raw: string | null): number {
  const n = Number.parseInt(raw ?? '1', 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
}

export function pressListHref(page: number, query: string): string {
  const params = new URLSearchParams();
  if (page > 1) params.set('page', String(page));
  const trimmed = query.trim();
  if (trimmed) params.set('search', trimmed);
  const qs = params.toString();
  return qs ? `/press?${qs}` : '/press';
}

export function pressListSuffix(page: number, query: string): string {
  const href = pressListHref(page, query);
  return href.slice('/press'.length);
}
