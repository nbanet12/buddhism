import { useEffect, useState, type FormEvent } from 'react';
import { MEMBERSHIP_INQUIRY_BRANCHES } from '../data/membership';
import { submitMembershipInquiry } from '../lib/membership-inquiry';

type FormState = {
  organizationName: string;
  representativeName: string;
  dharmaName: string;
  phone: string;
  email: string;
  branch: string;
  address: string;
  message: string;
};

const EMPTY: FormState = {
  organizationName: '',
  representativeName: '',
  dharmaName: '',
  phone: '',
  email: '',
  branch: '',
  address: '',
  message: '',
};

export function MembershipJoinInquiryModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');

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
    }
  }, [open]);

  if (!open) return null;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.organizationName.trim() || !form.representativeName.trim() || !form.phone.trim()) {
      setStatus('error');
      setError('단체명, 대표자 성명, 연락처는 필수입니다.');
      return;
    }
    setStatus('loading');
    setError('');
    try {
      await submitMembershipInquiry({
        organizationName: form.organizationName.trim(),
        representativeName: form.representativeName.trim(),
        dharmaName: form.dharmaName.trim() || undefined,
        phone: form.phone.trim(),
        email: form.email.trim() || undefined,
        branch: form.branch || undefined,
        address: form.address.trim() || undefined,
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
      className="join-inquiry-backdrop"
      role="presentation"
      onMouseDown={() => {
        if (status !== 'loading') onClose();
      }}
    >
      <section
        className="join-inquiry-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="join-inquiry-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="join-inquiry-close"
          onClick={onClose}
          disabled={status === 'loading'}
          aria-label="가입 문의 닫기"
        >
          닫기
        </button>

        <header className="join-inquiry-head">
          <h2 id="join-inquiry-title">가입 문의하기</h2>
          <p>입회신청서 안내를 위해 아래 내용을 남겨 주시면 사무국에서 확인 후 연락드립니다.</p>
        </header>

        {status === 'done' ? (
          <div className="join-inquiry-done" role="status">
            <p>가입 문의가 접수되었습니다. 사무국에서 확인 후 안내드리겠습니다.</p>
            <button type="button" className="join-cta" onClick={onClose}>
              확인
            </button>
          </div>
        ) : (
          <form className="join-inquiry-form" onSubmit={(e) => void onSubmit(e)}>
            <label>
              단체·종단 명칭 <span className="join-inquiry-req">*</span>
              <input
                value={form.organizationName}
                onChange={(e) => setForm((f) => ({ ...f, organizationName: e.target.value }))}
                placeholder="예) ○○종단 ○○지부"
                required
                autoComplete="organization"
              />
            </label>
            <div className="join-inquiry-row">
              <label>
                대표자 성명 <span className="join-inquiry-req">*</span>
                <input
                  value={form.representativeName}
                  onChange={(e) => setForm((f) => ({ ...f, representativeName: e.target.value }))}
                  placeholder="홍길동"
                  required
                  autoComplete="name"
                />
              </label>
              <label>
                법명
                <input
                  value={form.dharmaName}
                  onChange={(e) => setForm((f) => ({ ...f, dharmaName: e.target.value }))}
                  placeholder="선택 입력"
                />
              </label>
            </div>
            <div className="join-inquiry-row">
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
              <label>
                이메일
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="name@example.com"
                  autoComplete="email"
                />
              </label>
            </div>
            <label>
              지역(지부)
              <select value={form.branch} onChange={(e) => setForm((f) => ({ ...f, branch: e.target.value }))}>
                <option value="">선택</option>
                {MEMBERSHIP_INQUIRY_BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>
            <label className="join-inquiry-wide">
              소재지
              <input
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                placeholder="시·군·구 단위 또는 상세 주소"
                autoComplete="street-address"
              />
            </label>
            <label className="join-inquiry-wide">
              추가 문의 사항
              <textarea
                rows={4}
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                placeholder="가입 시기, 단체 규모, 기타 궁금한 점 등"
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
