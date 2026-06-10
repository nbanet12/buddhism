import { useLayoutEffect, useRef, useState } from 'react';

type ScrollRevealOptions = {
  /** 뷰포트에 얼마나 들어왔을 때 트리거할지 (0–1) */
  threshold?: number;
  /** 하단 여유 — 값을 키우면 조금 더 일찍 등장 */
  rootMargin?: string;
  /** 한 번만 재생 */
  once?: boolean;
};

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isRoughlyInView(el: HTMLElement, threshold: number): boolean {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight;
  const visible = Math.min(rect.bottom, vh) - Math.max(rect.top, 0);
  const ratio = rect.height > 0 ? visible / rect.height : 0;
  return ratio >= threshold || (rect.top < vh * 0.92 && rect.bottom > vh * 0.06);
}

export function useScrollReveal<T extends HTMLElement = HTMLElement>({
  threshold = 0.1,
  rootMargin = '0px 0px -6% 0px',
  once = true,
}: ScrollRevealOptions = {}) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (prefersReducedMotion()) {
      setInView(true);
      return;
    }

    if (isRoughlyInView(el, threshold)) {
      setInView(true);
      if (once) return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          setInView(true);
          if (once) obs.disconnect();
        }
      },
      { threshold, rootMargin },
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold, rootMargin, once]);

  return { ref, inView };
}
