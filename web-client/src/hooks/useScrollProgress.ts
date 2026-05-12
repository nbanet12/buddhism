import { useLayoutEffect, useRef, useState } from 'react';
import { isScrollDebugEnabled, logScrollDebug } from '../lib/scrollDebug';

/** HUD·훅 공통: 트랙 DOM 한 개에 대한 0~1 스크롤 진행률 */
export function computeTrackProgress(el: HTMLElement): number {
  const rect = el.getBoundingClientRect();
  const total = Math.max(1, rect.height - window.innerHeight);
  const scrolled = -rect.top;
  return Math.max(0, Math.min(1, scrolled / total));
}

/**
 * 스크롤 트랙 DOM 노드가 준비된 뒤 구독한다.
 * `useRef` + effect([ref])는 ref가 첫 effect 시점에 비면 리스너가 영구히 붙지 않을 수 있어,
 * 노드를 state/callback ref로 넘기는 방식이 안전하다.
 */
export function useScrollProgressForElement(element: HTMLElement | null): number {
  const [progress, setProgress] = useState(0);
  const lastProgressRef = useRef<number>(0);

  useLayoutEffect(() => {
    if (!element) return;

    let raf = 0;
    let cancelled = false;
    const sectionIndex = element.dataset.sectionIndex ?? '?';

    const update = () => {
      if (cancelled) return;
      const next = computeTrackProgress(element);

      // 모바일에서 스크롤 중 매 프레임 state 업데이트는 리렌더 폭증으로 이어질 수 있어,
      // 미세한 변화는 생략한다. (씬 연출에는 체감 차이가 거의 없음)
      const prev = lastProgressRef.current;
      if (Math.abs(next - prev) >= 0.0025 || next === 0 || next === 1) {
        lastProgressRef.current = next;
        setProgress(next);
      }

      logScrollDebug(`section-${sectionIndex}`, {
        scrollY: Math.round(window.scrollY),
        rectTop: Math.round(element.getBoundingClientRect().top),
        rectHeight: Math.round(element.getBoundingClientRect().height),
        innerHeight: window.innerHeight,
        progress: Number(next.toFixed(4)),
      });
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener('scroll', onScroll, { passive: true });
      vv.addEventListener('resize', onScroll);
    }

    if (isScrollDebugEnabled()) {
      console.warn('[scrollDebug] 리스너 부착', { sectionIndex, tag: element.tagName });
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (vv) {
        vv.removeEventListener('scroll', onScroll);
        vv.removeEventListener('resize', onScroll);
      }
    };
  }, [element]);

  return progress;
}
