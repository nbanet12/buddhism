import { useEffect, useState } from 'react';
import type { ConceptNavId } from '../data/concept';
import { cmsStore } from '../cms/hooks';
import { clearSession, getJson, isAdminRole, isLoggedIn, readAuthRole } from '../lib/auth';
import { BoardAdminPage } from './pages/BoardAdminPage';
import { InstitutionsAdminPage } from './pages/InstitutionsAdminPage';
import { PressAdminPage } from './pages/PressAdminPage';
import { MembersAdminPage } from './pages/MembersAdminPage';
import { DashboardPage, DonationsPage, InquiriesPage, UsersPage, type AdminOverviewPayload } from './pages/OpsAdminPages';
import { LeadershipAdminPage } from './pages/LeadershipAdminPage';
import { MembershipInquiriesAdminPage } from './pages/MembershipInquiriesAdminPage';
import { TrainingInquiriesAdminPage } from './pages/TrainingInquiriesAdminPage';
import { SiteImagesAdminPage } from './pages/SiteImagesAdminPage';
import { FooterAdminPage } from './pages/FooterAdminPage';
import { TrainingAdminPage } from './pages/TrainingAdminPage';
import './admin-shell.css';

export type AdminTab =
  | 'dashboard'
  | 'press'
  | 'news'
  | 'administration'
  | 'members'
  | 'leadership'
  | 'institutions'
  | 'training'
  | 'images'
  | 'footer'
  | 'users'
  | 'inquiries'
  | 'membershipInquiries'
  | 'trainingInquiries'
  | 'donations';

const TAB_PATHS: Record<AdminTab, string> = {
  dashboard: '/admin',
  press: '/admin/press',
  news: '/admin/news',
  administration: '/admin/administration',
  members: '/admin/members',
  leadership: '/admin/leadership',
  institutions: '/admin/institutions',
  training: '/admin/training',
  images: '/admin/images',
  footer: '/admin/footer',
  users: '/admin/users',
  inquiries: '/admin/inquiries',
  membershipInquiries: '/admin/membership-inquiries',
  trainingInquiries: '/admin/training-inquiries',
  donations: '/admin/donations',
};

const PATH_TABS = Object.fromEntries(
  Object.entries(TAB_PATHS).map(([tab, path]) => [path.replace(/\/$/, '') || '/admin', tab]),
) as Record<string, AdminTab>;

export function parseAdminTab(pathname: string): AdminTab {
  const normalized = pathname.replace(/\/$/, '') || '/';
  if (normalized === '/admin' || normalized.startsWith('/admin/')) {
    return PATH_TABS[normalized] ?? 'dashboard';
  }
  return 'dashboard';
}

type NavItem = { tab: AdminTab; label: string };
type NavGroup = { title: string; items: NavItem[] };

const NAV_GROUPS: NavGroup[] = [
  {
    title: '운영',
    items: [
      { tab: 'dashboard', label: '대시보드' },
      { tab: 'users', label: '사용자' },
      { tab: 'inquiries', label: '민원' },
      { tab: 'membershipInquiries', label: '가입 문의' },
      { tab: 'trainingInquiries', label: '수강 문의' },
      { tab: 'donations', label: '후원' },
    ],
  },
  {
    title: '콘텐츠',
    items: [
      { tab: 'press', label: '보도자료' },
      { tab: 'news', label: '공지사항' },
      { tab: 'administration', label: '종무 행정' },
    ],
  },
  {
    title: '조직',
    items: [
      { tab: 'members', label: '회원단체' },
      { tab: 'leadership', label: '조직·임원' },
      { tab: 'institutions', label: '부설기관' },
    ],
  },
  {
    title: '사이트',
    items: [
      { tab: 'training', label: '교육·수련' },
      { tab: 'images', label: '사이트 이미지' },
      { tab: 'footer', label: '푸터' },
    ],
  },
];

export function AdminShell({
  pathname,
  onNavigate,
  onAdminNavigate,
}: {
  pathname: string;
  onNavigate: (page: ConceptNavId) => void;
  onAdminNavigate: (path: string) => void;
}) {
  const tab = parseAdminTab(pathname);
  const [denied] = useState(() => !isAdminRole(readAuthRole()));
  const [loading, setLoading] = useState(!denied);
  const [data, setData] = useState<AdminOverviewPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, setCmsTick] = useState(0);

  useEffect(() => {
    cmsStore.getSnapshot();
    return cmsStore.subscribe(() => setCmsTick((n) => n + 1));
  }, []);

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
        if (!cancelled) {
          setData({ userProfiles: [], inquiries: [], donations: [] });
          setError(e instanceof Error ? e.message : '서버 데이터를 불러오지 못했습니다. CMS 메뉴는 계속 사용할 수 있습니다.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [denied, onNavigate]);

  const goTab = (next: AdminTab) => {
    onAdminNavigate(TAB_PATHS[next]);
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

  const opsData = data ?? { userProfiles: [], inquiries: [], donations: [] };
  const needsOps = tab === 'dashboard' || tab === 'users' || tab === 'inquiries' || tab === 'donations';

  return (
    <div className="admin-root">
      <aside className="admin-sidebar" aria-label="관리자 메뉴">
        <div className="admin-sidebar-brand">
          <strong>관리자</strong>
        </div>
        <nav className="admin-nav">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="admin-nav-group">
              <span className="admin-nav-label">{group.title}</span>
              {group.items.map((item) => (
                <button key={item.tab} type="button" data-active={tab === item.tab ? '1' : '0'} onClick={() => goTab(item.tab)}>
                  {item.label}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <div className="admin-sidebar-foot">
          <button type="button" onClick={() => onNavigate('intro')}>
            사이트로
          </button>
          <button type="button" onClick={goLogin}>
            로그아웃
          </button>
          <button type="button" className="ad-reset-btn" onClick={() => cmsStore.resetSnapshot()}>
            CMS 초기화
          </button>
        </div>
      </aside>

      <main className="admin-main">
        {loading && needsOps ? <p className="ad-loading">서버 데이터 불러오는 중…</p> : null}
        {error ? (
          <div className="ad-warn" role="status">
            {error}
          </div>
        ) : null}

        {tab === 'dashboard' ? <DashboardPage data={opsData} /> : null}
        {tab === 'users' ? <UsersPage data={opsData} /> : null}
        {tab === 'inquiries' ? <InquiriesPage data={opsData} /> : null}
        {tab === 'membershipInquiries' ? <MembershipInquiriesAdminPage /> : null}
        {tab === 'trainingInquiries' ? <TrainingInquiriesAdminPage /> : null}
        {tab === 'donations' ? <DonationsPage data={opsData} /> : null}
        {tab === 'press' ? <PressAdminPage /> : null}
        {tab === 'news' ? <BoardAdminPage kind="news" /> : null}
        {tab === 'administration' ? <BoardAdminPage kind="administration" /> : null}
        {tab === 'members' ? <MembersAdminPage /> : null}
        {tab === 'leadership' ? <LeadershipAdminPage /> : null}
        {tab === 'institutions' ? <InstitutionsAdminPage /> : null}
        {tab === 'training' ? <TrainingAdminPage /> : null}
        {tab === 'images' ? <SiteImagesAdminPage /> : null}
        {tab === 'footer' ? <FooterAdminPage /> : null}
      </main>
    </div>
  );
}
