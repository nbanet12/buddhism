/**
 * API 베이스 URL (`VITE_API_URL`, 저장소 루트 `.env`에서 로드).
 *
 * 비우면 상대 경로 `/api/...` 를 씁니다. dev 에서는 브라우저가 `localhost:5173` 으로
 * 요청하고, Vite 가 `vite.config.ts` 프록시로 `localhost:3001` 서버에 전달합니다.
 * (Network 탭에 5173 이 보이는 것이 정상입니다.)
 *
 * Network 탭에 3001 을 직접 보고 싶다면 `.env` 에 `VITE_API_URL=http://localhost:3001` 설정.
 * 프로덕션 빌드 전에는 `VITE_API_URL=https://api.example.com` 형태로 설정하세요.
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

/** 로그인 토큰 없이 공개 API 호출 (만료된 Bearer로 401 나는 것 방지) */
export async function publicGetJson<T>(path: string): Promise<T> {
  const res = await fetch(apiUrl(path), {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  const text = await res.text();
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    if (text.trim().startsWith('{')) {
      try {
        const j = JSON.parse(text) as { message?: string };
        if (j.message) msg = j.message;
      } catch {
        /* ignore */
      }
    } else if (text.trim()) {
      msg = text.trim();
    }
    throw new Error(msg);
  }
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error('서버가 빈 본문으로 응답했습니다.');
  }
  return JSON.parse(trimmed) as T;
}
