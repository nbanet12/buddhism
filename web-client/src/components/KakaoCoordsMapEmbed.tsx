import { DBOA_HQ_COORDINATES, kakaoMapCoordsUrl } from '../data/directions-map';

type KakaoCoordsMapEmbedProps = {
  lat?: number;
  lng?: number;
  label?: string;
};

/**
 * 카카오맵 좌표 링크 페이지를 iframe으로 표시합니다.
 * RoughMap 퍼가기 설정이 없을 때 사용하며, 지정 좌표에 핀이 표시됩니다.
 */
export function KakaoCoordsMapEmbed({
  lat = DBOA_HQ_COORDINATES.lat,
  lng = DBOA_HQ_COORDINATES.lng,
  label = '대한불교종단총연합회 중부본회',
}: KakaoCoordsMapEmbedProps) {
  const src = kakaoMapCoordsUrl(lat, lng, label);

  return (
    <iframe
      title={`카카오맵 — ${label}`}
      src={src}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
    />
  );
}
