import { useCallback, useEffect, useState, type MouseEvent } from 'react';

interface PressArticleBodyProps {
  html: string;
}

export function PressArticleBody({ html }: PressArticleBodyProps) {
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!lightboxSrc) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxSrc(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxSrc]);

  const onBodyClick = useCallback((event: MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLImageElement)) return;
    if (!target.classList.contains('press-body-img')) return;
    setLightboxSrc(target.currentSrc || target.src);
  }, []);

  const closeLightbox = useCallback(() => setLightboxSrc(null), []);

  return (
    <>
      <div className="press-article-body" onClick={onBodyClick} dangerouslySetInnerHTML={{ __html: html }} />
      {lightboxSrc ? (
        <div
          className="press-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="이미지 확대"
          onClick={closeLightbox}
        >
          <button type="button" className="press-lightbox-close" aria-label="닫기" onClick={closeLightbox}>
            ×
          </button>
          <img className="press-lightbox-img" src={lightboxSrc} alt="" onClick={(event) => event.stopPropagation()} />
        </div>
      ) : null}
    </>
  );
}
