import { useEffect, useRef, useState, type FormEvent } from 'react';
import { SiteImagePlacementPreview } from '../components/SiteImagePlacementPreview';
import { adminFetchSiteImages, adminSaveSiteImages } from '../../cms/api';
import { cmsStore } from '../../cms/hooks';
import { SITE_IMAGE_GROUPS, SITE_IMAGE_META } from '../../data/site-image-meta';
import { resolveSiteImageEntry, SITE_IMAGES, type SiteImageId } from '../../data/site-images';
import { AdminPageHeader, AdminPanel, Field, useToast } from '../shared';

function effectivePreviewSrc(id: SiteImageId, srcInput: string): string {
  if (srcInput.trim()) return srcInput.trim();
  const overrides = cmsStore.listSiteImageOverrides();
  return resolveSiteImageEntry(id, overrides).src;
}

export function SiteImagesAdminPage() {
  const { show, node } = useToast();
  const [selected, setSelected] = useState<SiteImageId>(SITE_IMAGE_GROUPS[0].ids[0]);
  const [alt, setAlt] = useState('');
  const [src, setSrc] = useState('');
  const [saving, setSaving] = useState(false);
  const [tick, setTick] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return cmsStore.subscribe(() => setTick((n) => n + 1));
  }, []);

  useEffect(() => {
    let cancelled = false;
    adminFetchSiteImages()
      .then((remote) => {
        if (!cancelled) cmsStore.mergeSiteImagesFromServer(remote);
      })
      .catch(() => {
        /* 로컬·기본값 */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const overrides = cmsStore.listSiteImageOverrides();
  const base = SITE_IMAGES[selected];
  const current = overrides[selected];

  useEffect(() => {
    const o = cmsStore.getSiteImageOverride(selected);
    setAlt(o?.alt ?? base.alt);
    setSrc(o?.src ?? '');
  }, [selected, base.alt, tick]);

  const onFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setSrc(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const persist = async (message: string) => {
    setSaving(true);
    try {
      const payload = cmsStore.listSiteImageOverrides();
      await adminSaveSiteImages(payload);
      show(message);
    } catch (e) {
      show(e instanceof Error ? e.message : '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const onSave = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedSrc = src.trim();
    if (trimmedSrc) {
      cmsStore.updateSiteImage(selected, { alt, src: trimmedSrc });
    } else {
      cmsStore.clearSiteImage(selected);
    }
    await persist('이미지가 저장되었습니다.');
  };

  const onReset = async () => {
    cmsStore.clearSiteImage(selected);
    setSrc('');
    setAlt(base.alt);
    await persist('기본 이미지로 되돌렸습니다.');
  };

  const previewSrc = effectivePreviewSrc(selected, src);
  const isCustom = Boolean(current?.src);

  return (
    <>
      {node}
      <AdminPageHeader
        title="사이트 이미지"
        lead="페이지·섹션별 이미지 슬롯을 관리합니다. 비어 있으면 현재 사이트에 쓰이는 기본(번들) 이미지가 적용됩니다."
      />

      <div className="ad-image-workspace">
        <AdminPanel title="슬롯 목록">
          <div className="ad-slot-groups">
            {SITE_IMAGE_GROUPS.map((group) => (
              <div key={group.page} className="ad-slot-group">
                <span className="ad-slot-group-label">{group.page}</span>
                <div className="ad-slot-list">
                  {group.ids.map((id) => (
                    <button
                      key={id}
                      type="button"
                      className={id === selected ? 'active' : ''}
                      onClick={() => setSelected(id)}
                    >
                      <span>{SITE_IMAGE_META[id].placement}</span>
                      {overrides[id]?.src ? <span className="ad-badge">교체됨</span> : null}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </AdminPanel>

        <div className="ad-image-editor">
          <SiteImagePlacementPreview id={selected} src={previewSrc} alt={alt} />

          <form onSubmit={(e) => void onSave(e)}>
            <AdminPanel title="이미지 설정">
              <div className="ad-image-preview ad-image-preview--compact">
                <img src={previewSrc} alt={alt} />
              </div>
              <p className="ad-image-default-note">
                기본 이미지: {isCustom ? '사용자 지정으로 교체됨' : '현재 사이트 기본값 사용 중'}
              </p>
              <Field label="대체 텍스트 (alt)">
                <input value={alt} onChange={(e) => setAlt(e.target.value)} required />
              </Field>
              <Field label="이미지 URL 또는 data URL">
                <input value={src} onChange={(e) => setSrc(e.target.value)} placeholder="비우면 기본 이미지 사용" />
              </Field>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />
              <div className="ad-form-actions">
                <button type="button" className="ad-btn ad-btn--ghost" onClick={() => fileRef.current?.click()} disabled={saving}>
                  파일 업로드
                </button>
                <button type="button" className="ad-btn ad-btn--ghost" onClick={() => void onReset()} disabled={saving}>
                  기본 이미지로
                </button>
                <button type="submit" className="ad-btn ad-btn--primary" disabled={saving}>
                  {saving ? '저장 중…' : '저장'}
                </button>
              </div>
            </AdminPanel>
          </form>
        </div>
      </div>
    </>
  );
}
