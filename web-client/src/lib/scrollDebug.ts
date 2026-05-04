const lastLog = new Map<string, number>();
const THROTTLE_MS = 400;

export function isScrollDebugEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('debugScroll')) return true;
    const hash = url.hash;
    const qi = hash.indexOf('?');
    if (qi >= 0 && new URLSearchParams(hash.slice(qi + 1)).has('debugScroll')) return true;
    if (hash.includes('debugScroll')) return true;
    if (window.sessionStorage.getItem('DEBUG_SCROLL') === '1') return true;
    if (window.localStorage.getItem('DEBUG_SCROLL') === '1') return true;
  } catch {
    /* ignore */
  }
  return false;
}

/** URL에 `?debugScroll` 또는 sessionStorage/localStorage `DEBUG_SCROLL=1` 일 때만 출력 (키당 스로틀) */
export function logScrollDebug(key: string, payload: Record<string, unknown>): void {
  if (!isScrollDebugEnabled()) return;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const prev = lastLog.get(key) ?? 0;
  if (now - prev < THROTTLE_MS) return;
  lastLog.set(key, now);
  console.warn(`[scrollDebug] ${key}`, payload);
}
