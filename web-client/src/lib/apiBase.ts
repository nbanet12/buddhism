/**
 * API 베이스 URL (`VITE_API_URL`, 저장소 루트 `.env`에서 로드).
 * 비우면 동일 출처(예: Vite dev의 `/api` 프록시)를 사용합니다.
 * 프로덕션 빌드 전에 `VITE_API_URL=https://api.example.com` 형태로 설정하세요.
 */
export function getApiBase(): string {
  const v = import.meta.env.VITE_API_URL as string | undefined;
  if (v && v.trim().length > 0) return v.trim().replace(/\/+$/, '');
  return '';
}

export function apiUrl(path: string): string {
  const base = getApiBase();
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${base}${p}`;
}
