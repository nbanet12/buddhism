import { useLayoutEffect, useState, type RefObject } from 'react';

/**
 * 가로 갤러리: 카드 실제 너비 + gap(px). transform %는 트랙 기준이라 카드 flex %와 어긋나 마지막 카드가 잘릴 수 있음.
 */
export function useGalleryStep(viewportRef: RefObject<HTMLElement | null>): number {
  const [stepPx, setStepPx] = useState(0);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const measure = () => {
      const card = viewport.querySelector<HTMLElement>('.gal-card');
      const track = viewport.querySelector<HTMLElement>('.gal-track');
      if (!card) return;

      const gapValue = track ? getComputedStyle(track).gap || getComputedStyle(track).columnGap : '0';
      const gap = Number.parseFloat(gapValue) || 0;
      const width = card.getBoundingClientRect().width;
      if (width > 0) setStepPx(width + gap);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(viewport);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [viewportRef]);

  return stepPx;
}

export function galleryTrackTransform(continuous: number, stepPx: number, maxIndex: number): string {
  if (stepPx <= 0) {
    return `translateX(calc(${-continuous} * (60% + 2vw)))`;
  }
  const maxOffset = Math.max(0, maxIndex * stepPx);
  const offset = Math.min(continuous * stepPx, maxOffset);
  return `translateX(-${offset}px)`;
}
