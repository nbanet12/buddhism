import { useEffect, useState, type FormEvent } from 'react';
import * as cmsApi from '../../cms/api';
import type { FoundationContent } from '../../cms/types';
import { AdminPageHeader, AdminPanel, Field, useToast } from '../shared';

export function InstitutionsAdminPage() {
  const { show, node } = useToast();
  const [foundation, setFoundation] = useState<FoundationContent | null>(null);
  const [sponsorsText, setSponsorsText] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [f, sponsors] = await Promise.all([cmsApi.adminGetFoundation(), cmsApi.adminGetSponsors()]);
        setFoundation(f);
        setSponsorsText(sponsors.join('\n'));
      } catch (err) {
        show(err instanceof Error ? err.message : '데이터를 불러오지 못했습니다.');
      }
    })();
  }, []);

  const onSaveFoundation = async (e: FormEvent) => {
    e.preventDefault();
    if (!foundation) return;
    try {
      await cmsApi.adminSaveFoundation(foundation);
      show('복지재단 정보가 저장되었습니다.');
    } catch (err) {
      show(err instanceof Error ? err.message : '저장에 실패했습니다.');
    }
  };

  const onSaveSponsors = async (e: FormEvent) => {
    e.preventDefault();
    const sponsors = sponsorsText.split('\n').map((s) => s.trim()).filter(Boolean);
    try {
      await cmsApi.adminSaveSponsors(sponsors);
      show('후원단체 목록이 저장되었습니다.');
    } catch (err) {
      show(err instanceof Error ? err.message : '저장에 실패했습니다.');
    }
  };

  const updateField = (index: number, value: string) => {
    if (!foundation) return;
    setFoundation({
      ...foundation,
      fields: foundation.fields.map((row, i) => (i === index ? { ...row, value } : row)),
    });
  };

  const updateIntro = (index: number, value: string) => {
    if (!foundation) return;
    setFoundation({
      ...foundation,
      introParagraphs: foundation.introParagraphs.map((p, i) => (i === index ? value : p)),
    });
  };

  if (!foundation) {
    return (
      <>
        {node}
        <AdminPageHeader title="부설기관" lead="복지재단 상세·후원단체 목록을 관리합니다." />
        <p className="ad-loading">불러오는 중…</p>
      </>
    );
  }

  return (
    <>
      {node}
      <AdminPageHeader title="부설기관" lead="복지재단 상세·후원단체 목록을 관리합니다. 서버에 저장됩니다." />

      <form onSubmit={(e) => void onSaveFoundation(e)}>
        <AdminPanel title="복지재단">
          <div className="ad-form-grid">
            {foundation.introParagraphs.map((p, i) => (
              <Field key={`intro-${i}`} label={`소개 문단 ${i + 1}`}>
                <textarea rows={3} value={p} onChange={(e) => updateIntro(i, e.target.value)} />
              </Field>
            ))}
            <Field label="사업 제목">
              <input value={foundation.programTitle} onChange={(e) => setFoundation((f) => (f ? { ...f, programTitle: e.target.value } : f))} />
            </Field>
            <Field label="사업 설명">
              <textarea rows={4} value={foundation.programBody} onChange={(e) => setFoundation((f) => (f ? { ...f, programBody: e.target.value } : f))} />
            </Field>
            {foundation.fields.map((row, i) => (
              <Field key={row.label} label={row.label}>
                <input value={row.value} onChange={(e) => updateField(i, e.target.value)} />
              </Field>
            ))}
          </div>
          <button type="submit" className="ad-btn ad-btn--primary">
            복지재단 저장
          </button>
        </AdminPanel>
      </form>

      <form onSubmit={(e) => void onSaveSponsors(e)}>
        <AdminPanel title="후원단체 (한 줄에 하나)">
          <textarea rows={8} value={sponsorsText} onChange={(e) => setSponsorsText(e.target.value)} />
          <button type="submit" className="ad-btn ad-btn--primary">
            후원단체 저장
          </button>
        </AdminPanel>
      </form>
    </>
  );
}
