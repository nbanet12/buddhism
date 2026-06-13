import { AdminEmpty, AdminPageHeader, AdminPanel, clip, formatWhen } from '../shared';

type UserProfileRow = {
  id: string;
  email: string;
  displayName: string | null;
  role: string;
  createdAt: string;
};

type InquiryRow = {
  id: string;
  userId: string | null;
  name: string | null;
  phone: string | null;
  email: string | null;
  subject: string;
  message: string;
  createdAt: string;
};

type DonationRow = {
  id: string;
  userId: string | null;
  amount: number;
  currency: string;
  method: string | null;
  note: string | null;
  createdAt: string;
};

export type AdminOverviewPayload = {
  userProfiles: UserProfileRow[];
  inquiries: InquiryRow[];
  donations: DonationRow[];
};

export function DashboardPage({ data }: { data: AdminOverviewPayload }) {
  const counts = {
    users: data.userProfiles.length,
    inquiries: data.inquiries.length,
    donations: data.donations.length,
  };

  return (
    <>
      <AdminPageHeader title="대시보드" lead="운영 데이터(사용자·민원·후원)와 사이트 콘텐츠를 한곳에서 관리합니다." />
      <div className="ad-cards">
        <div className="ad-card">
          <div className="ad-label">사용자</div>
          <div className="ad-value">{counts.users}</div>
        </div>
        <div className="ad-card">
          <div className="ad-label">민원</div>
          <div className="ad-value">{counts.inquiries}</div>
        </div>
        <div className="ad-card">
          <div className="ad-label">후원 건수</div>
          <div className="ad-value">{counts.donations}</div>
        </div>
      </div>
      <AdminPanel title="메뉴 안내">
        <ul className="ad-hint-list">
          <li>보도자료 — Supabase 기사 저장소 (등록·수정·삭제, /press 노출)</li>
          <li>공지·종무·회원단체·교육 — 서버 CMS API 저장</li>
          <li>사용자·민원·가입 문의·후원 — 앱 DB (민원·가입 문의는 사이트 폼에서 접수)</li>
        </ul>
      </AdminPanel>
    </>
  );
}

export function UsersPage({ data }: { data: AdminOverviewPayload }) {
  return (
    <>
      <AdminPageHeader title="사용자" lead="앱 DB에 저장된 프로필(최대 200건, 최신순)." />
      <AdminPanel title={`목록 (${data.userProfiles.length})`}>
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>이메일</th>
                <th>표시 이름</th>
                <th>역할</th>
                <th>가입일</th>
              </tr>
            </thead>
            <tbody>
              {data.userProfiles.length === 0 ? (
                <AdminEmpty colSpan={4} />
              ) : (
                data.userProfiles.map((u) => (
                  <tr key={u.id}>
                    <td className="ad-mono">{u.email}</td>
                    <td>{u.displayName ?? '—'}</td>
                    <td>{u.role}</td>
                    <td>{formatWhen(u.createdAt)}</td>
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

export function InquiriesPage({ data }: { data: AdminOverviewPayload }) {
  return (
    <>
      <AdminPageHeader title="민원" lead="민원 접수 폼에서 전송된 내역입니다." />
      <AdminPanel title={`목록 (${data.inquiries.length})`}>
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>일시</th>
                <th>제목</th>
                <th>문의자</th>
                <th>연락</th>
                <th>내용</th>
              </tr>
            </thead>
            <tbody>
              {data.inquiries.length === 0 ? (
                <AdminEmpty colSpan={5} />
              ) : (
                data.inquiries.map((q) => (
                  <tr key={q.id}>
                    <td>{formatWhen(q.createdAt)}</td>
                    <td>{q.subject}</td>
                    <td>{q.name ?? '—'}</td>
                    <td className="ad-mono ad-clip">{[q.email, q.phone].filter(Boolean).join(' · ') || '—'}</td>
                    <td className="ad-clip" title={q.message}>
                      {clip(q.message, 120)}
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

export function DonationsPage({ data }: { data: AdminOverviewPayload }) {
  return (
    <>
      <AdminPageHeader title="후원" lead="후원 신청 폼에서 전송된 내역입니다." />
      <AdminPanel title={`목록 (${data.donations.length})`}>
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>일시</th>
                <th>금액</th>
                <th>통화</th>
                <th>수단</th>
                <th>비고</th>
              </tr>
            </thead>
            <tbody>
              {data.donations.length === 0 ? (
                <AdminEmpty colSpan={5} />
              ) : (
                data.donations.map((d) => (
                  <tr key={d.id}>
                    <td>{formatWhen(d.createdAt)}</td>
                    <td>{d.amount > 0 ? d.amount.toLocaleString('ko-KR') : '협의'}</td>
                    <td>{d.currency}</td>
                    <td>{d.method ?? '—'}</td>
                    <td className="ad-clip" title={d.note ?? ''}>
                      {d.note ? clip(d.note, 80) : '—'}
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
