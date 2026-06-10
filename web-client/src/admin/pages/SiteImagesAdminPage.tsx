import { useRef, useState, type FormEvent } from 'react';
import { SITE_IMAGES, type SiteImageId } from '../../data/site-images';
import { cmsStore } from '../../cms/hooks';
import { AdminPageHeader, AdminPanel, Field, useToast } from '../shared';

const IMAGE_IDS = Object.keys(SITE_IMAGES) as SiteImageId[];

export function SiteImagesAdminPage() {
  const { show, node } = useToast();
  const [selected, setSelected] = useState<SiteImageId>(IMAGE_IDS[0]);
  const overrides = cmsStore.listSiteImageOverrides();
  const base = SITE_IMAGES[selected];
  const current = overrides[selected];
  const [alt, setAlt] = useState(current?.alt ?? base.alt);
  const [src, setSrc] = useState(current?.src ?? '');
  const fileRef = useRef<HTMLInputElement>(null);

  const select = (id: SiteImageId) => {
    setSelected(id);
    const o = cmsStore.getSiteImageOverride(id);
    setAlt(o?.alt ?? SITE_IMAGES[id].alt);
    setSrc(o?.src ?? '');
  };

  const onFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setSrc(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const onSave = (e: FormEvent) => {
    e.preventDefault();
    cmsStore.updateSiteImage(selected, { alt, src: src || undefined });
    show('이미지가 저장되었습니다.');
  };

  const preview = src || base.fallback;

  return (
    <>
      {node}
      <AdminPageHeader title="사이트 이미지" lead="랜딩·서브페이지 이미지 슬롯을 관리합니다. 백엔드 연동 시 URL 업로드로 전환됩니다." />

      <div className="ad-split">
        <AdminPanel title="슬롯 목록">
          <div className="ad-slot-list">
            {IMAGE_IDS.map((id) => (
              <button key={id} type="button" className={id === selected ? 'active' : ''} onClick={() => select(id)}>
                <span className="ad-mono">{id}</span>
                {overrides[id]?.src ? <span className="ad-badge">교체됨</span> : null}
              </button>
            ))}
          </div>
        </AdminPanel>

        <form onSubmit={onSave}>
          <AdminPanel title={selected}>
            <div className="ad-image-preview">
              <img src={preview} alt={alt} />
            </div>
            <Field label="대체 텍스트 (alt)">
              <input value={alt} onChange={(e) => setAlt(e.target.value)} required />
            </Field>
            <Field label="이미지 URL 또는 data URL">
              <input value={src} onChange={(e) => setSrc(e.target.value)} placeholder="https://... 또는 파일 업로드" />
            </Field>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />
            <div className="ad-form-actions">
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => fileRef.current?.click()}>
                파일 업로드
              </button>
              <button type="button" className="ad-btn ad-btn--ghost" onClick={() => setSrc('')}>
                기본 이미지로
              </button>
              <button type="submit" className="ad-btn ad-btn--primary">
                저장
              </button>
            </div>
          </AdminPanel>
        </form>
      </div>
    </>
  );
}
