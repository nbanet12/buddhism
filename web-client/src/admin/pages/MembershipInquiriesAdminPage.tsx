import { useEffect, useState } from 'react';
import { getJson } from '../../lib/auth';
import type { MembershipInquiryRow } from '../../lib/membership-inquiry';
import { AdminEmpty, AdminPageHeader, AdminPanel, clip, formatWhen } from '../shared';

export function MembershipInquiriesAdminPage() {
  const [rows, setRows] = useState<MembershipInquiryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await getJson<MembershipInquiryRow[]>('/api/admin/membership-inquiries');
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
        title="가입 문의"
        lead="가입 안내 페이지(/join)에서 접수된 회원 종단 가입 문의입니다."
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
                <th>단체명</th>
                <th>대표자</th>
                <th>연락</th>
                <th>지역</th>
                <th>내용</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <AdminEmpty colSpan={6} message={loading ? '불러오는 중…' : '접수된 가입 문의가 없습니다.'} />
              ) : (
                rows.map((row) => (
                  <tr key={row.id}>
                    <td>{formatWhen(row.createdAt)}</td>
                    <td>{row.organizationName}</td>
                    <td>
                      {row.representativeName}
                      {row.dharmaName ? ` (${row.dharmaName})` : ''}
                    </td>
                    <td className="ad-mono ad-clip">
                      {[row.phone, row.email].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td>{row.branch ?? '—'}</td>
                    <td className="ad-clip" title={[row.address, row.message].filter(Boolean).join('\n')}>
                      {clip([row.address, row.message].filter(Boolean).join(' · ') || '—', 120)}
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
