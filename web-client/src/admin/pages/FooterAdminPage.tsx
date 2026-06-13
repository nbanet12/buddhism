import { useEffect, useState, type FormEvent } from 'react';
import * as cmsApi from '../../cms/api';
import type { FooterContent, FooterLink } from '../../cms/types';
import { DEFAULT_FOOTER } from '../../data/footer';
import { AdminPageHeader, AdminPanel, Field, useToast } from '../shared';

export function FooterAdminPage() {
  const { show, node } = useToast();
  const [footer, setFooter] = useState<FooterContent>(DEFAULT_FOOTER);

  useEffect(() => {
    (async () => {
      try {
        const data = await cmsApi.adminGetFooter();
        setFooter(data);
      } catch (err) {
        show(err instanceof Error ? err.message : '푸터 정보를 불러오지 못했습니다.');
      }
    })();
  }, []);

  const onSave = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await cmsApi.adminSaveFooter(footer);
      show('푸터가 저장되었습니다.');
    } catch (err) {
      show(err instanceof Error ? err.message : '저장에 실패했습니다.');
    }
  };

  const updateLink = (index: number, key: keyof FooterLink, value: string) => {
    setFooter((f) => ({
      ...f,
      links: f.links.map((link, i) => (i === index ? { ...link, [key]: value || null } : link)),
    }));
  };

  return (
    <>
      {node}
      <AdminPageHeader title="푸터" lead="사이트 하단 푸터 문구·연락처·링크를 관리합니다. 서버 DB에 저장됩니다." />

      <form onSubmit={(e) => void onSave(e)}>
        <AdminPanel title="브랜드">
          <div className="ad-form-grid">
            <Field label="영문명">
              <input value={footer.nameEn} onChange={(e) => setFooter((f) => ({ ...f, nameEn: e.target.value }))} />
            </Field>
            <Field label="한글명 (첫 줄)">
              <input value={footer.nameLine1} onChange={(e) => setFooter((f) => ({ ...f, nameLine1: e.target.value }))} />
            </Field>
            <Field label="한글명 (둘째 줄)">
              <input value={footer.nameLine2} onChange={(e) => setFooter((f) => ({ ...f, nameLine2: e.target.value }))} />
            </Field>
            <Field label="약칭 (Copyright)">
              <input value={footer.abbr} onChange={(e) => setFooter((f) => ({ ...f, abbr: e.target.value }))} />
            </Field>
          </div>
        </AdminPanel>

        <AdminPanel title="연락처·안내">
          <div className="ad-form-grid">
            <Field label="주소">
              <input value={footer.address} onChange={(e) => setFooter((f) => ({ ...f, address: e.target.value }))} />
            </Field>
            <Field label="전화">
              <input value={footer.phone} onChange={(e) => setFooter((f) => ({ ...f, phone: e.target.value }))} />
            </Field>
            <Field label="이메일">
              <input
                type="email"
                value={footer.email}
                onChange={(e) => setFooter((f) => ({ ...f, email: e.target.value }))}
              />
            </Field>
            <Field label="법인 등록 안내">
              <input
                value={footer.registration}
                onChange={(e) => setFooter((f) => ({ ...f, registration: e.target.value }))}
              />
            </Field>
            <Field label="설립 연도">
              <input
                value={footer.foundedYear}
                onChange={(e) => setFooter((f) => ({ ...f, foundedYear: e.target.value }))}
              />
            </Field>
            <Field label="법적 지위">
              <input
                value={footer.legalStatus}
                onChange={(e) => setFooter((f) => ({ ...f, legalStatus: e.target.value }))}
              />
            </Field>
          </div>
        </AdminPanel>

        <AdminPanel title="하단 링크">
          <div className="ad-form-grid">
            {footer.links.map((link, index) => (
              <div key={`${link.label}-${index}`} className="ad-form-grid ad-form-grid--pair">
                <Field label={`링크 ${index + 1} 라벨`}>
                  <input value={link.label} onChange={(e) => updateLink(index, 'label', e.target.value)} />
                </Field>
                <Field label="경로 (비우면 버튼만)">
                  <input
                    value={link.path ?? ''}
                    placeholder="/privacy"
                    onChange={(e) => updateLink(index, 'path', e.target.value)}
                  />
                </Field>
              </div>
            ))}
          </div>
        </AdminPanel>

        <div className="ad-form-actions">
          <button type="submit" className="ad-btn ad-btn--primary">
            저장
          </button>
        </div>
      </form>
    </>
  );
}
