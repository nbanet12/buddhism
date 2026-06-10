import type { ReactNode } from 'react';
import { ImageSlot } from './ImageSlot';
import type { SiteImageId } from '../data/site-images';

export function SubpageHero({
  imageId,
  children,
  className = '',
}: {
  imageId?: SiteImageId;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`concept-sub-hero${imageId ? ' concept-sub-hero--visual' : ''} ${className}`.trim()}>
      <div className="concept-sub-hero-copy">{children}</div>
      {imageId ? (
        <div className="concept-sub-hero-visual" aria-hidden="true">
          <ImageSlot id={imageId} />
        </div>
      ) : null}
    </section>
  );
}
