import type { CSSProperties } from 'react';
import { resolveSiteImage, type SiteImageId } from '../data/site-images';

interface ImageSlotProps {
  id: SiteImageId;
  className?: string;
  style?: CSSProperties;
}

/** 사이트 이미지 슬롯. `site-images.ts`에서 src를 지정하면 실제 이미지로 교체됩니다. */
export function ImageSlot({ id, className = '', style }: ImageSlotProps) {
  const { src, alt } = resolveSiteImage(id);
  return (
    <img
      src={src}
      alt={alt}
      className={`image-slot ${className}`.trim()}
      style={style}
      loading="lazy"
      decoding="async"
      draggable={false}
    />
  );
}
