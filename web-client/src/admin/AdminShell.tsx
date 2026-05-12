import { useEffect, useState } from 'react';
import type { ConceptNavId } from '../data/concept';
import { clearSession, getJson, isAdminRole, isLoggedIn, readAuthRole } from '../lib/auth';
import './admin-shell.css';

export type AdminTab = 'dashboard' | 'users' | 'inquiries' | 'donations';

export function parseAdminTab(route: string): AdminTab {
  if (!route.startsWith('admin')) return 'dashboard';
  if (route === 'admin' || route === 'admin/') return 'dashboard';
  const rest = route.startsWith('admin/') ? route.slice('admin/'.length) : '';
  if (rest === 'users') return 'users';
  if (rest === 'inquiries') return 'inquiries';
  if (rest === 'donations') return 'donations';
  return 'dashboard';
}

function hashForTab(tab: AdminTab): string {
  switch (tab) {
    case 'dashboard':
      return 'admin';
    case 'users':
      return 'admin/users';
    case 'inquiries':
      return 'admin/inquiries';
    case 'donations':
      return 'admin/donations';
    default:
      return 'admin';
  }
}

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

type AdminOverviewPayload = {
  userProfiles: UserProfileRow[];
  inquiries: InquiryRow[];
  donations: DonationRow[];
};

function formatWhen(iso: string): string {
  try {
    return new Date(iso).toLocaleString('ko-KR', { dateStyle: 'short', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

function clip(s: string, max: number): string {
  if (s.length <= max) return s;
  return `${s.slice(0, max)}…`;
}

export function AdminShell({
  route,
  onNavigate,
}: {
  route: string;
  onNavigate: (page: ConceptNavId) => void;
}) {
  const tab = parseAdminTab(route);
  const [denied] = useState(() => !isAdminRole(readAuthRole()));
  const [loading, setLoading] = useState(!denied);
  const [data, setData] = useState<AdminOverviewPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (denied) {
      const t = window.setTimeout(() => onNavigate(isLoggedIn() ? 'intro' : 'login'), 2200);
      return () => window.clearTimeout(t);
    }
    let cancelled = false;
    (async () => {
      try {
        const payload = await getJson<AdminOverviewPayload>('/api/admin/overview');
        if (!cancelled) setData(payload);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : '데이터를 불러오지 못했습니다.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [denied, onNavigate]);

  const goTab = (next: AdminTab) => {
    window.location.hash = hashForTab(next);
  };

  const goLogin = () => {
    clearSession();
    onNavigate('login');
  };

  if (denied) {
    return (
      <div className="admin-gate-simple">
        <p role="alert">이 영역은 관리자만 이용할 수 있습니다. 잠시 후 이전 화면으로 이동합니다.</p>
      </div>
    );
  }

  const counts = data
    ? {
        users: data.userProfiles.length,
        inquiries: data.inquiries.length,
        donations: data.donations.length,
      }
    : null;

  return (
    <div className="admin-root">
      <aside className="admin-sidebar" aria-label="관리자 메뉴">
        <div className="admin-sidebar-brand">
          <span className="ad-mono">console</span>
          <strong>운영</strong>
        </div>
        <nav className="admin-nav">
          <button type="button" data-active={tab === 'dashboard' ? '1' : '0'} onClick={() => goTab('dashboard')}>
            대시보드
          </button>
          <button type="button" data-active={tab === 'users' ? '1' : '0'} onClick={() => goTab('users')}>
            사용자
          </button>
          <button type="button" data-active={tab === 'inquiries' ? '1' : '0'} onClick={() => goTab('inquiries')}>
            민원
          </button>
          <button type="button" data-active={tab === 'donations' ? '1' : '0'} onClick={() => goTab('donations')}>
            후원
          </button>
        </nav>
        <div className="admin-sidebar-foot">
          <button type="button" onClick={() => onNavigate('intro')}>
            사이트로
          </button>
          <button type="button" onClick={goLogin}>
            로그아웃
          </button>
        </div>
      </aside>

      <main className="admin-main">
        {loading ? <p className="ad-loading">데이터 불러오는 중…</p> : null}
        {error ? (
          <div className="ad-error" role="alert">
            {error}
            <div>
              <button type="button" onClick={goLogin}>
                다시 로그인
              </button>
            </div>
          </div>
        ) : null}

        {data && !loading ? (
          <>
            {tab === 'dashboard' ? (
              <>
                <h1>대시보드</h1>
                <p className="ad-lead">최근 데이터 요약입니다. 각 메뉴에서 상세 목록을 확인하세요.</p>
                <div className="ad-cards">
                  <div className="ad-card">
                    <div className="ad-label">사용자</div>
                    <div className="ad-value">{counts!.users}</div>
                  </div>
                  <div className="ad-card">
                    <div className="ad-label">민원</div>
                    <div className="ad-value">{counts!.inquiries}</div>
                  </div>
                  <div className="ad-card">
                    <div className="ad-label">후원 건수</div>
                    <div className="ad-value">{counts!.donations}</div>
                  </div>
                </div>
              </>
            ) : null}

            {tab === 'users' ? (
              <>
                <h1>사용자</h1>
                <p className="ad-lead">앱 DB에 저장된 프로필(최대 200건, 최신순).</p>
                <section className="ad-panel">
                  <div className="ad-panel-head">목록 ({data.userProfiles.length})</div>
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
                          <tr>
                            <td colSpan={4} className="ad-empty">
                              데이터 없음
                            </td>
                          </tr>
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
                </section>
              </>
            ) : null}

            {tab === 'inquiries' ? (
              <>
                <h1>민원</h1>
                <p className="ad-lead">접수 내역(최대 200건, 최신순).</p>
                <section className="ad-panel">
                  <div className="ad-panel-head">목록 ({data.inquiries.length})</div>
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
                          <tr>
                            <td colSpan={5} className="ad-empty">
                              데이터 없음
                            </td>
                          </tr>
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
                </section>
              </>
            ) : null}

            {tab === 'donations' ? (
              <>
                <h1>후원</h1>
                <p className="ad-lead">기록(최대 200건, 최신순).</p>
                <section className="ad-panel">
                  <div className="ad-panel-head">목록 ({data.donations.length})</div>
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
                          <tr>
                            <td colSpan={5} className="ad-empty">
                              데이터 없음
                            </td>
                          </tr>
                        ) : (
                          data.donations.map((d) => (
                            <tr key={d.id}>
                              <td>{formatWhen(d.createdAt)}</td>
                              <td>{d.amount.toLocaleString('ko-KR')}</td>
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
                </section>
              </>
            ) : null}
          </>
        ) : null}
      </main>
    </div>
  );
}
