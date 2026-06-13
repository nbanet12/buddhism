import { SITE_IMAGE_META, type SiteImagePreviewLayout } from '../../data/site-image-meta';

function LayoutFrame({
  layout,
  src,
  alt,
  label,
}: {
  layout: SiteImagePreviewLayout;
  src: string;
  alt: string;
  label: string;
}) {
  const img = <img src={src} alt={alt} className="ad-placement-img" />;

  switch (layout) {
    case 'hero':
      return (
        <div className="ad-placement ad-placement--hero">
          <div className="ad-placement__media">{img}</div>
          <div className="ad-placement__copy">
            <span className="ad-placement__line" />
            <span className="ad-placement__line ad-placement__line--short" />
          </div>
        </div>
      );
    case 'split':
      return (
        <div className="ad-placement ad-placement--split">
          <div className="ad-placement__media">{img}</div>
          <div className="ad-placement__copy">
            <span className="ad-placement__line" />
            <span className="ad-placement__line" />
            <span className="ad-placement__line ad-placement__line--short" />
          </div>
        </div>
      );
    case 'stack-card':
      return (
        <div className="ad-placement ad-placement--stack-card">
          <div className="ad-placement__media">{img}</div>
          <div className="ad-placement__copy">
            <strong>{label}</strong>
            <span className="ad-placement__line" />
            <span className="ad-placement__line ad-placement__line--short" />
          </div>
        </div>
      );
    case 'initiative':
      return (
        <div className="ad-placement ad-placement--initiative">
          <div className="ad-placement__media">{img}</div>
          <div className="ad-placement__copy">
            <span className="ad-placement__tag">사업</span>
            <strong>{label}</strong>
          </div>
        </div>
      );
    case 'bento':
      return (
        <div className="ad-placement ad-placement--bento">
          <div className="ad-placement__media">{img}</div>
          <div className="ad-placement__bento-side">
            <span className="ad-placement__line" />
            <span className="ad-placement__mini" />
          </div>
        </div>
      );
    case 'quote':
      return (
        <div className="ad-placement ad-placement--quote">
          <div className="ad-placement__media">{img}</div>
          <div className="ad-placement__copy">
            <span className="ad-placement__line" />
            <span className="ad-placement__line ad-placement__line--short" />
          </div>
        </div>
      );
    case 'gallery':
      return (
        <div className="ad-placement ad-placement--gallery">
          <div className="ad-placement__media">{img}</div>
          <strong>{label}</strong>
        </div>
      );
    case 'certificate':
      return (
        <div className="ad-placement ad-placement--certificate">
          <div className="ad-placement__media">{img}</div>
          <strong>{label}</strong>
        </div>
      );
    case 'activity':
      return (
        <div className="ad-placement ad-placement--activity">
          <div className="ad-placement__media">{img}</div>
          <strong>{label}</strong>
        </div>
      );
    case 'foundation':
      return (
        <div className="ad-placement ad-placement--foundation">
          <div className="ad-placement__copy">
            <span className="ad-placement__line" />
            <span className="ad-placement__line" />
          </div>
          <div className="ad-placement__media">{img}</div>
        </div>
      );
    case 'page-hero':
    default:
      return (
        <div className="ad-placement ad-placement--page-hero">
          <div className="ad-placement__copy">
            <span className="ad-placement__line ad-placement__line--title" />
            <span className="ad-placement__line ad-placement__line--short" />
          </div>
          <div className="ad-placement__media">{img}</div>
        </div>
      );
  }
}

export function SiteImagePlacementPreview({
  id,
  src,
  alt,
}: {
  id: import('../../data/site-images').SiteImageId;
  src: string;
  alt: string;
}) {
  const meta = SITE_IMAGE_META[id];

  return (
    <div className="ad-placement-panel">
      <div className="ad-placement-head">
        <span className="ad-placement-page">{meta.page}</span>
        {meta.pagePath ? <span className="ad-placement-path">{meta.pagePath}</span> : null}
        <h3>{meta.section}</h3>
        <p>{meta.placement}</p>
        <code className="ad-mono ad-placement-id">{id}</code>
      </div>
      <div className="ad-placement-stage" aria-hidden="true">
        <LayoutFrame layout={meta.layout} src={src} alt={alt} label={meta.placement} />
      </div>
    </div>
  );
}
