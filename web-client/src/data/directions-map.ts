/** 중부본회 — 카카오맵 검색·표시용 */
export const DBOA_HQ_MAP_SEARCH_ADDRESS = '경기도 안성시 일죽면 주래본죽로 315-17';

/** WGS84 (도로·지번 기준 근사 좌표) */
export const DBOA_HQ_COORDINATES = {
  lat: 37.0892,
  lng: 127.4785,
} as const;

/**
 * 카카오맵 지도 퍼가기(RoughMap) — map.kakao.com 에서 주소 검색 후
 * 「공유 → HTML 태그 복사 → 소스 생성」 값으로 갱신합니다.
 */
export const DBOA_HQ_ROUGHMAP: { timestamp: string; key: string } | null = null;

export function mapSearchAddress(address: string): string {
  const trimmed = address.replace(/\s*\([^)]*\)\s*$/, '').trim();
  return trimmed || DBOA_HQ_MAP_SEARCH_ADDRESS;
}

export function kakaoMapCoordsUrl(lat: number, lng: number, label?: string): string {
  const name = label ? encodeURIComponent(label) : '';
  return name
    ? `https://map.kakao.com/link/map/${name},${lat},${lng}`
    : `https://map.kakao.com/link/map/${lat},${lng}`;
}

export function kakaoMapSearchUrl(address: string): string {
  return `https://map.kakao.com/link/search/${encodeURIComponent(address)}`;
}

/** 푸터 링크 라벨 — path 없이 모달로 연결 */
export const FOOTER_DIRECTIONS_LABEL = '오시는 길';
