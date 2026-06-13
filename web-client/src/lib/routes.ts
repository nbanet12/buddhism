import type { ConceptNavId } from '../data/concept';

/** 빌드 시 정적 HTML을 생성하는 SEO 대상 경로 */
export const PRERENDER_PATHS = ['/', '/members', '/training', '/press', '/civil', '/join', '/support'] as const;

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

export const NAV_PATH: Record<ConceptNavId, string> = {
  intro: '/',
  institutions: '/institutions',
  members: '/members',
  training: '/training',
  administration: '/administration',
  news: '/news',
  press: '/press',
  civil: '/civil',
  join: '/join',
  support: '/support',
  login: '/login',
  signup: '/signup',
  admin: '/admin',
};

export function pathForNav(page: ConceptNavId): string {
  return NAV_PATH[page];
}

/** 예전 `#concept/members` 등 hash URL → History path */
export function legacyHashToPath(hashRoute: string): string | null {
  const raw = hashRoute.replace(/^#/, '').trim();
  if (!raw || raw === 'concept' || raw === 'concept/intro') return '/';

  if (raw.startsWith('concept/')) {
    const rest = raw.slice('concept/'.length);
    return `/${rest}`;
  }

  const known: Record<string, string> = {
    join: '/join',
    support: '/support',
    login: '/login',
    signup: '/signup',
    layout: '/layout',
  };
  if (known[raw]) return known[raw];

  if (raw === 'admin' || raw.startsWith('admin/')) return `/${raw}`;

  const publicPages = ['institutions', 'members', 'training', 'press', 'civil', 'administration', 'news'] as const;
  if ((publicPages as readonly string[]).includes(raw)) return `/${raw}`;

  return null;
}

export type AppSection = '' | 'concept' | 'join' | 'support' | 'login' | 'signup' | 'terms' | 'privacy' | 'admin';

export function sectionForPath(pathname: string): AppSection {
  const path = normalizePathname(pathname);
  if (path === '/layout') return '';
  if (path === '/join') return 'join';
  if (path === '/support') return 'support';
  if (path === '/login') return 'login';
  if (path === '/signup') return 'signup';
  if (path === '/terms') return 'terms';
  if (path === '/privacy') return 'privacy';
  if (path === '/admin' || path.startsWith('/admin/')) return 'admin';
  return 'concept';
}
