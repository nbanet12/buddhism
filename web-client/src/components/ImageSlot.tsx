import type { CSSProperties } from 'react';
import { useSiteImageResolved } from '../cms/hooks';
import type { SiteImageId } from '../data/site-images';

interface ImageSlotProps {
  id: SiteImageId;
  className?: string;
  style?: CSSProperties;
}

/** 사이트 이미지 슬롯 — 어드민 CMS·기본값(`site-images.ts`)을 반영합니다. */
export function ImageSlot({ id, className = '', style }: ImageSlotProps) {
  const { src, alt } = useSiteImageResolved(id);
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
