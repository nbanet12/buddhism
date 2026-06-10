import { useCallback, useState, type FormEvent, type ReactNode } from 'react';

export function formatWhen(iso: string): string {
  try {
    return new Date(iso).toLocaleString('ko-KR', { dateStyle: 'short', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

export function clip(s: string, max: number): string {
  if (s.length <= max) return s;
  return `${s.slice(0, max)}…`;
}

export function AdminPageHeader({ title, lead, actions }: { title: string; lead?: string; actions?: ReactNode }) {
  return (
    <div className="ad-page-head">
      <div>
        <h1>{title}</h1>
        {lead ? <p className="ad-lead">{lead}</p> : null}
      </div>
      {actions ? <div className="ad-page-actions">{actions}</div> : null}
    </div>
  );
}

export function AdminPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="ad-panel">
      <div className="ad-panel-head">{title}</div>
      {children}
    </section>
  );
}

export function AdminEmpty({ colSpan, message = '데이터 없음' }: { colSpan: number; message?: string }) {
  return (
    <tr>
      <td colSpan={colSpan} className="ad-empty">
        {message}
      </td>
    </tr>
  );
}

export function AdminModal({
  title,
  open,
  onClose,
  onSubmit,
  children,
  submitLabel = '저장',
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
  children: ReactNode;
  submitLabel?: string;
}) {
  if (!open) return null;
  return (
    <div className="ad-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <form className="ad-modal" role="dialog" aria-modal="true" onMouseDown={(e) => e.stopPropagation()} onSubmit={onSubmit}>
        <div className="ad-modal-head">
          <h2>{title}</h2>
          <button type="button" className="ad-btn ad-btn--ghost" onClick={onClose}>
            닫기
          </button>
        </div>
        <div className="ad-modal-body">{children}</div>
        <div className="ad-modal-foot">
          <button type="button" className="ad-btn ad-btn--ghost" onClick={onClose}>
            취소
          </button>
          <button type="submit" className="ad-btn ad-btn--primary">
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="ad-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  const show = useCallback((text: string) => {
    setMsg(text);
    window.setTimeout(() => setMsg(null), 2400);
  }, []);
  const node = msg ? (
    <div className="ad-toast" role="status">
      {msg}
    </div>
  ) : null;
  return { show, node };
}
