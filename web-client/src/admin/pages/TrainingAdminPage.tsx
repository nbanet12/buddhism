import { useEffect, useState, type FormEvent } from 'react';
import * as cmsApi from '../../cms/api';
import { normalizeTraining } from '../../cms/hooks';
import type { TrainingContent } from '../../cms/types';
import { AdminPageHeader, AdminPanel, Field, useToast } from '../shared';

function linesToList(text: string): string[] {
  return text.split('\n').map((s) => s.trim()).filter(Boolean);
}

export function TrainingAdminPage() {
  const { show, node } = useToast();
  const [training, setTraining] = useState<TrainingContent | null>(null);
  const [goalsText, setGoalsText] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const data = normalizeTraining(await cmsApi.adminGetTraining());
        setTraining(data);
        setGoalsText(data.goals.join('\n'));
      } catch (err) {
        show(err instanceof Error ? err.message : '데이터를 불러오지 못했습니다.');
      }
    })();
  }, []);

  const onSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!training) return;
    try {
      await cmsApi.adminSaveTraining({ ...training, goals: linesToList(goalsText) });
      show('교육·수련 콘텐츠가 저장되었습니다.');
    } catch (err) {
      show(err instanceof Error ? err.message : '저장에 실패했습니다.');
    }
  };

  const updateActivity = (index: number, key: 'title' | 'excerpt' | 'imageUrl', value: string) => {
    setTraining((t) =>
      t
        ? {
            ...t,
            activityCards: t.activityCards.map((c, i) => (i === index ? { ...c, [key]: value } : c)),
          }
        : t,
    );
  };

  const updateCourse = (index: number, key: 'title' | 'date' | 'period', value: string) => {
    setTraining((t) =>
      t
        ? {
            ...t,
            courses: t.courses.map((c, i) => (i === index ? { ...c, [key]: value } : c)),
          }
        : t,
    );
  };

  if (!training) {
    return (
      <>
        {node}
        <AdminPageHeader title="교육·수련" lead="교육 및 수련 페이지 콘텐츠를 관리합니다." />
        <p className="ad-loading">불러오는 중…</p>
      </>
    );
  }

  return (
    <>
      {node}
      <AdminPageHeader title="교육·수련" lead="교육 및 수련 페이지 콘텐츠를 관리합니다. 서버에 저장됩니다." />

      <form onSubmit={(e) => void onSave(e)}>
        <AdminPanel title="증서 안내">
          <Field label="증서 섹션 설명">
            <input value={training.certificatesIntro} onChange={(e) => setTraining((t) => (t ? { ...t, certificatesIntro: e.target.value } : t))} />
          </Field>
        </AdminPanel>

        <AdminPanel title="교육 목표 (한 줄에 하나)">
          <textarea rows={6} value={goalsText} onChange={(e) => setGoalsText(e.target.value)} />
        </AdminPanel>

        <AdminPanel title="교육 강좌">
          <div className="ad-form-grid">
            {training.courses.map((course, i) => (
              <div key={`${course.title}-${i}`} className="ad-subcard">
                <Field label={`강좌 ${i + 1} 제목`}>
                  <input value={course.title} onChange={(e) => updateCourse(i, 'title', e.target.value)} />
                </Field>
                <Field label="개강일">
                  <input value={course.date} onChange={(e) => updateCourse(i, 'date', e.target.value)} />
                </Field>
                <Field label="기간">
                  <input value={course.period} onChange={(e) => updateCourse(i, 'period', e.target.value)} />
                </Field>
              </div>
            ))}
          </div>
        </AdminPanel>

        <AdminPanel title="활동 카드">
          <div className="ad-form-grid">
            {training.activityCards.map((card, i) => (
              <div key={card.id} className="ad-subcard">
                <Field label={`카드 ${i + 1} 제목`}>
                  <input value={card.title} onChange={(e) => updateActivity(i, 'title', e.target.value)} />
                </Field>
                <Field label="요약">
                  <textarea rows={3} value={card.excerpt} onChange={(e) => updateActivity(i, 'excerpt', e.target.value)} />
                </Field>
                <Field label="이미지 URL">
                  <input value={card.imageUrl} onChange={(e) => updateActivity(i, 'imageUrl', e.target.value)} />
                </Field>
              </div>
            ))}
          </div>
        </AdminPanel>

        <button type="submit" className="ad-btn ad-btn--primary">
          저장
        </button>
      </form>
    </>
  );
}
