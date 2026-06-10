import { useLayoutEffect, useState } from 'react';

/**
 * 뷰포트 세로 중앙이 속한 `data-section-index` 트랙을 고름 (test/components.jsx useActiveSection과 동일).
 * DOM에 같은 조건을 만족하는 노드가 여럿이면 가장 작은 인덱스(위쪽 구간)를 택해 스크롤 스파이가 흔들리지 않게 함.
 */
export function useActiveSection(count: number): number {
  const [active, setActive] = useState(0);

  useLayoutEffect(() => {
    if (count <= 0) {
      setActive(0);
      return;
    }
    // 스크롤마다 querySelectorAll + getBoundingClientRect 반복은 모바일 Safari에서 비용이 큼.
    // 중앙선(50%) 교차 여부만 판단하도록 IntersectionObserver로 대체.
    //
    // rootMargin을 위/아래 -50%로 주면 "뷰포트 중앙 얇은 띠"를 루트로 본 효과가 난다.
    // 해당 띠와 교차하는 요소를 active 후보로 보고, 가장 작은 idx를 선택.

    const candidates = new Map<Element, number>();
    const visible = new Set<Element>();

    const pick = () => {
      let best: number | null = null;
      for (const el of visible) {
        const idx = candidates.get(el);
        if (idx == null) continue;
        if (best === null || idx < best) best = idx;
      }
      const next = best ?? 0;
      setActive((prev) => (prev === next ? prev : next));
    };

    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target);
          else visible.delete(e.target);
        }
        pick();
      },
      {
        root: null,
        rootMargin: '-50% 0px -50% 0px',
        threshold: 0,
      },
    );

    // layout cover (idx=0)
    const layoutCover = document.querySelector<HTMLElement>('main.layout-stage .layout-first-section');
    if (layoutCover) {
      candidates.set(layoutCover, 0);
      obs.observe(layoutCover);
    }

    // scene tracks + 모바일 단순 스크롤 섹션
    document
      .querySelectorAll<HTMLElement>(
        'main.stage .scene-track[data-section-index], main.stage .simple-section[data-section-index]',
      )
      .forEach((el) => {
      const idx = Number(el.dataset.sectionIndex ?? NaN);
      if (!Number.isFinite(idx)) return;
      candidates.set(el, idx);
      obs.observe(el);
    });

    // 초기 1회 픽 (observer 콜백이 늦게 올 수 있음)
    pick();

    return () => {
      obs.disconnect();
    };
  }, [count]);

  return Math.min(active, Math.max(0, count - 1));
}
