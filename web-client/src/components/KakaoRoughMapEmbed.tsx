import { useEffect, useId, useMemo } from 'react';

const ROUGHMAP_LOADER_SRC = 'https://ssl.daumcdn.net/dmaps/map_js_init/roughmapLoader.js';
const LOADER_ID = 'daum-roughmap-loader';

type KakaoRoughMapEmbedProps = {
  timestamp: string;
  mapKey: string;
  height?: number;
};

function loadRoughmapScript(): Promise<void> {
  if (window.daum?.roughmap?.Lander) return Promise.resolve();
  const existing = document.getElementById(LOADER_ID) as HTMLScriptElement | null;
  if (existing) {
    return new Promise((resolve, reject) => {
      if (window.daum?.roughmap?.Lander) {
        resolve();
        return;
      }
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('카카오맵 스크립트를 불러오지 못했습니다.')), {
        once: true,
      });
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.id = LOADER_ID;
    script.charset = 'UTF-8';
    script.src = ROUGHMAP_LOADER_SRC;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('카카오맵 스크립트를 불러오지 못했습니다.'));
    document.head.appendChild(script);
  });
}

/** 카카오맵(구 다음지도) 지도 퍼가기 — API 키 없이 마커·줌 지원 */
export function KakaoRoughMapEmbed({ timestamp, mapKey, height = 360 }: KakaoRoughMapEmbedProps) {
  const reactId = useId();
  const containerId = useMemo(() => `daumRoughmapContainer${timestamp}-${reactId.replace(/:/g, '')}`, [timestamp, reactId]);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const render = () => {
      if (cancelled) return;
      const el = document.getElementById(containerId);
      if (!el) return;

      if (!window.daum?.roughmap?.Lander) {
        timer = setTimeout(render, 80);
        return;
      }

      el.innerHTML = '';
      new window.daum.roughmap.Lander({
        timestamp: String(timestamp),
        key: String(mapKey),
        mapWidth: '100%',
        mapHeight: String(height),
      }).render();
    };

    void loadRoughmapScript()
      .then(() => {
        if (!cancelled) render();
      })
      .catch(() => {
        /* DirectionsModal fallback handles failure */
      });

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [containerId, timestamp, mapKey, height]);

  return <div id={containerId} className="root_daum_roughmap root_daum_roughmap_landing directions-roughmap-host" />;
}
