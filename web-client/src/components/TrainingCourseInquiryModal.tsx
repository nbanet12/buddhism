import { useEffect, useState, type FormEvent } from 'react';
import { useFormUserDefaults } from '../hooks/useFormUserDefaults';
import { submitTrainingInquiry } from '../lib/training-inquiry';

type FormState = {
  applicantName: string;
  phone: string;
  email: string;
  courseTitle: string;
  message: string;
};

const EMPTY: FormState = {
  applicantName: '',
  phone: '',
  email: '',
  courseTitle: '',
  message: '',
};

export function TrainingCourseInquiryModal({
  open,
  onClose,
  courseOptions,
}: {
  open: boolean;
  onClose: () => void;
  courseOptions: string[];
}) {
  const userDefaults = useFormUserDefaults();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');
  const [prefilled, setPrefilled] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && status !== 'loading') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, status]);

  useEffect(() => {
    if (!open) {
      setForm(EMPTY);
      setStatus('idle');
      setError('');
      setPrefilled(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open || prefilled) return;
    if (!userDefaults.name && !userDefaults.email) return;
    setForm((f) => ({
      ...f,
      applicantName: userDefaults.name || f.applicantName,
      email: userDefaults.email || f.email,
    }));
    setPrefilled(true);
  }, [open, userDefaults, prefilled]);

  if (!open) return null;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.applicantName.trim() || !form.phone.trim()) {
      setStatus('error');
      setError('성명과 연락처는 필수입니다.');
      return;
    }
    setStatus('loading');
    setError('');
    try {
      await submitTrainingInquiry({
        applicantName: form.applicantName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        courseTitle: form.courseTitle || undefined,
        message: form.message.trim() || undefined,
      });
      setStatus('done');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : '접수에 실패했습니다.');
    }
  };

  return (
    <div
      className="join-inquiry-backdrop training-inquiry-backdrop"
      role="presentation"
      onMouseDown={() => {
        if (status !== 'loading') onClose();
      }}
    >
      <section
        className="join-inquiry-modal training-inquiry-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="training-inquiry-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="join-inquiry-close"
          onClick={onClose}
          disabled={status === 'loading'}
          aria-label="수강 문의 닫기"
        >
          닫기
        </button>

        <header className="join-inquiry-head">
          <h2 id="training-inquiry-title">강좌·수강 문의</h2>
          <p>개강 일정·수강 신청·법계 과정 문의를 남겨 주시면 사무국에서 확인 후 연락드립니다.</p>
        </header>

        {status === 'done' ? (
          <div className="join-inquiry-done" role="status">
            <p>수강 문의가 접수되었습니다. 사무국에서 확인 후 안내드리겠습니다.</p>
            <button type="button" className="join-cta" onClick={onClose}>
              확인
            </button>
          </div>
        ) : (
          <form className="join-inquiry-form training-inquiry-form" onSubmit={(e) => void onSubmit(e)}>
            <label>
              성명 <span className="join-inquiry-req">*</span>
              <input
                value={form.applicantName}
                onChange={(e) => setForm((f) => ({ ...f, applicantName: e.target.value }))}
                placeholder="홍길동"
                required
                autoComplete="name"
              />
            </label>
            <label>
              연락처 <span className="join-inquiry-req">*</span>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="010-0000-0000"
                required
                autoComplete="tel"
              />
            </label>
            <label className="join-inquiry-wide">
              이메일
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="name@example.com"
                autoComplete="email"
              />
            </label>
            <label className="join-inquiry-wide">
              관심 강좌
              <select value={form.courseTitle} onChange={(e) => setForm((f) => ({ ...f, courseTitle: e.target.value }))}>
                <option value="">선택 (미정 가능)</option>
                {courseOptions.map((title) => (
                  <option key={title} value={title}>
                    {title}
                  </option>
                ))}
              </select>
            </label>
            <label className="join-inquiry-wide">
              문의 내용
              <textarea
                rows={4}
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                placeholder="수강 희망 시기, 법계 과정, 기타 궁금한 점"
              />
            </label>
            {status === 'error' && error ? (
              <p className="join-inquiry-feedback join-inquiry-feedback--error" role="alert">
                {error}
              </p>
            ) : null}
            <div className="join-inquiry-actions">
              <button type="button" className="join-cta join-cta--ghost" onClick={onClose} disabled={status === 'loading'}>
                취소
              </button>
              <button type="submit" className="join-cta" disabled={status === 'loading'}>
                {status === 'loading' ? '접수 중…' : '문의 접수'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
