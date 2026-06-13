import { useEffect } from 'react';
import {
  DBOA_HQ_COORDINATES,
  DBOA_HQ_ROUGHMAP,
  kakaoMapCoordsUrl,
  kakaoMapSearchUrl,
  mapSearchAddress,
} from '../data/directions-map';
import { KakaoCoordsMapEmbed } from './KakaoCoordsMapEmbed';
import { KakaoRoughMapEmbed } from './KakaoRoughMapEmbed';

type DirectionsModalProps = {
  open: boolean;
  onClose: () => void;
  address: string;
};

export function DirectionsModal({ open, onClose, address }: DirectionsModalProps) {
  const searchAddress = mapSearchAddress(address);
  const mapLabel = '대한불교종단총연합회 중부본회';
  const roughmap = DBOA_HQ_ROUGHMAP;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="directions-modal-backdrop"
      role="presentation"
      onMouseDown={onClose}
    >
      <section
        className="directions-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="directions-modal-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button type="button" className="directions-modal-close" onClick={onClose} aria-label="오시는 길 닫기">
          닫기
        </button>

        <header className="directions-modal-head">
          <span className="mono">오시는 길 · 카카오맵</span>
          <h2 id="directions-modal-title">중부본회</h2>
          <p className="directions-modal-address">{address}</p>
        </header>

        <div
          className={`directions-map${roughmap ? '' : ' directions-map--coords'}`}
          aria-label="카카오맵 위치"
        >
          {roughmap ? (
            <KakaoRoughMapEmbed timestamp={roughmap.timestamp} mapKey={roughmap.key} height={360} />
          ) : (
            <KakaoCoordsMapEmbed
              lat={DBOA_HQ_COORDINATES.lat}
              lng={DBOA_HQ_COORDINATES.lng}
              label={mapLabel}
            />
          )}
        </div>

        <footer className="directions-modal-foot">
          <a
            className="directions-modal-link"
            href={kakaoMapCoordsUrl(DBOA_HQ_COORDINATES.lat, DBOA_HQ_COORDINATES.lng, mapLabel)}
            target="_blank"
            rel="noopener noreferrer"
          >
            카카오맵에서 크게 보기
          </a>
          <a
            className="directions-modal-link directions-modal-link--sub"
            href={kakaoMapSearchUrl(searchAddress)}
            target="_blank"
            rel="noopener noreferrer"
          >
            주소로 검색
          </a>
        </footer>
      </section>
    </div>
  );
}
