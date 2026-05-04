import { useLayoutEffect, useState } from 'react';

/**
 * 뷰포트 세로 중앙이 속한 `data-section-index` 트랙을 고름 (test/components.jsx useActiveSection과 동일).
 * DOM에 같은 조건을 만족하는 노드가 여럿이면 가장 작은 인덱스(위쪽 구간)를 택해 스크롤 스파이가 흔들리지 않게 함.
 */
export function useActiveSection(count: number): number {
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    let raf = 0;

    const update = () => {
      const center = window.innerHeight / 2;
      let best: number | null = null;

      const layoutCover = document.querySelector<HTMLElement>('main.layout-stage .layout-first-section');
      if (layoutCover) {
        const r = layoutCover.getBoundingClientRect();
        if (r.top <= center && r.bottom >= center) best = 0;
      }

      document.querySelectorAll<HTMLElement>('main.stage .scene-track[data-section-index]').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= center && rect.bottom >= center) {
          const idx = Number(el.dataset.sectionIndex ?? NaN);
          if (!Number.isFinite(idx)) return;
          if (best === null || idx < best) best = idx;
        }
      });

      const next = best ?? 0;
      setActive((prev) => (prev === next ? prev : next));
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [count]);

  return Math.min(active, Math.max(0, count - 1));
}
