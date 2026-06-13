import { useEffect, useState } from 'react';
import { getJson } from '../../lib/auth';
import type { TrainingInquiryRow } from '../../lib/training-inquiry';
import { AdminEmpty, AdminPageHeader, AdminPanel, clip, formatWhen } from '../shared';

export function TrainingInquiriesAdminPage() {
  const [rows, setRows] = useState<TrainingInquiryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getJson<TrainingInquiryRow[]>('/api/admin/training-inquiries');
        if (!cancelled) setRows(data);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : '목록을 불러오지 못했습니다.');
          setRows([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <AdminPageHeader
        title="수강 문의"
        lead="교육·수련 페이지에서 접수된 강좌·수강 문의입니다."
      />
      {error ? (
        <div className="ad-warn" role="alert">
          {error}
        </div>
      ) : null}
      <AdminPanel title={`목록 (${rows.length})${loading ? ' · 불러오는 중…' : ''}`}>
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>일시</th>
                <th>성명</th>
                <th>연락</th>
                <th>관심 강좌</th>
                <th>내용</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <AdminEmpty colSpan={5} message={loading ? '불러오는 중…' : '접수된 수강 문의가 없습니다.'} />
              ) : (
                rows.map((row) => (
                  <tr key={row.id}>
                    <td>{formatWhen(row.createdAt)}</td>
                    <td>{row.applicantName}</td>
                    <td className="ad-mono ad-clip">
                      {[row.phone, row.email].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td>{row.courseTitle ?? '—'}</td>
                    <td className="ad-clip" title={row.message ?? undefined}>
                      {clip(row.message ?? '—', 120)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </AdminPanel>
    </>
  );
}
