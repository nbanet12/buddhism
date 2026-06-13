import type { ConceptNavId, ConceptPageId } from '../data/concept';
import { SITE_FACTS } from '../data/site-facts';
import { DBOA_ORG } from '../data/dboa';
import { normalizePathname, pathForNav } from './routes';

const SITE_NAME = DBOA_ORG.nameKo;
const SITE_NAME_SHORT = DBOA_ORG.abbr;
const DEFAULT_DESCRIPTION =
  `${SITE_NAME}(${SITE_NAME_SHORT}) 공식 안내. 설립 ${SITE_FACTS.foundedYear}년, 등록 회원단체 ${SITE_FACTS.memberOrgCountLabel}. ` +
  '종단 간 화합, 불교문화·교육·국제교류, 사회공헌과 회원단체 현황을 제공합니다.';

export type SeoMeta = {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  /** prerender HTML 본문 스니펫용 */
  heading?: string;
};

function pageTitle(segment: string): string {
  return segment ? `${segment} | ${SITE_NAME}` : SITE_NAME;
}

export function resolveSiteOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  const fromEnv = import.meta.env.VITE_SITE_URL as string | undefined;
  return fromEnv?.trim().replace(/\/+$/, '') || '';
}

export function absoluteUrl(path: string): string {
  const origin = resolveSiteOrigin();
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return origin ? `${origin}${normalized}` : normalized;
}

export function seoForPathname(pathname: string): SeoMeta {
  const path = normalizePathname(pathname);

  if (path === '/support') {
    return {
      title: pageTitle('후원안내'),
      description:
        `${SITE_NAME} 후원·협찬 안내. 문화 교류, 공동 행사, 사회공헌, 교육·포교 사업에 참여할 수 있습니다.`,
      path: '/support',
      heading: '후원과 협찬 안내',
    };
  }

  if (path === '/join') {
    return {
      title: pageTitle('회원 종단 가입 안내'),
      description:
        `${SITE_NAME} 회원 종단 가입 안내. 가입 취지, 입회신청서·회비 납부 절차, 회원 직함 제도와 문의 방법을 안내합니다.`,
      path: '/join',
      heading: '회원 종단 가입 안내',
    };
  }

  if (path === '/login') {
    return {
      title: pageTitle('로그인'),
      description: `${SITE_NAME} 회원 로그인.`,
      path: '/login',
      noindex: true,
    };
  }

  if (path === '/signup') {
    return {
      title: pageTitle('회원가입'),
      description: `${SITE_NAME} 회원가입.`,
      path: '/signup',
      noindex: true,
    };
  }

  if (path === '/terms') {
    return {
      title: pageTitle('이용약관'),
      description: `${SITE_NAME} 웹사이트 이용약관.`,
      path: '/terms',
      heading: '이용약관',
    };
  }

  if (path === '/privacy') {
    return {
      title: pageTitle('개인정보 처리방침'),
      description: `${SITE_NAME} 개인정보 처리방침.`,
      path: '/privacy',
      heading: '개인정보 처리방침',
    };
  }

  if (path === '/admin' || path.startsWith('/admin/')) {
    return {
      title: pageTitle('관리자'),
      description: `${SITE_NAME} 관리자 콘솔.`,
      path: path,
      noindex: true,
    };
  }

  const pages: Record<string, SeoMeta> = {
    '/': {
      title: SITE_NAME,
      description: DEFAULT_DESCRIPTION,
      path: '/',
      heading: DBOA_ORG.vision,
    },
    '/institutions': {
      title: pageTitle('부설기관'),
      description:
        'SBC 서울불교방송, 불교일보, 불교문화 아카이브, Global Dharma Center 등 DBOA 부설·연계 기관 안내.',
      path: '/institutions',
      heading: '부설기관',
    },
    '/members': {
      title: pageTitle('회원단체 현황'),
      description:
        `등록 회원단체 ${SITE_FACTS.memberOrgCountLabel} 현황. 법인 이사회·사무국·산하 단체 안내와 전국 불교 종단·단체 명칭, 대표, 소재지 검색·열람.`,
      path: '/members',
      heading: '회원단체 현황',
    },
    '/training': {
      title: pageTitle('교육 및 수련'),
      description:
        '불교교육 강좌, 문화·포교 사업, 법계 과정 안내. 사교교원 대법당 정규 강좌와 연합 교육·문화 행사.',
      path: '/training',
      heading: '교육 및 수련',
    },
    '/press': {
      title: pageTitle('뉴스'),
      description: '연합회·종단 관련 보도를 모아 확인할 수 있습니다.',
      path: '/press',
      heading: '뉴스',
    },
    '/civil': {
      title: pageTitle('민원 접수'),
      description: `${SITE_NAME} 민원·문의 접수. 행정, 회원단체, 교육·수련 관련 문의를 남길 수 있습니다.`,
      path: '/civil',
      heading: '민원 접수',
    },
    '/administration': {
      title: pageTitle('종무 행정'),
      description: `${SITE_NAME} 종무 행정 게시판. 회의 안내, 업무 공지, 행정 문서를 확인합니다.`,
      path: '/administration',
      noindex: true,
    },
    '/news': {
      title: pageTitle('공지사항'),
      description: `${SITE_NAME} 공지사항. 연합회 안내와 소식을 확인합니다.`,
      path: '/news',
      noindex: true,
    },
  };

  if (/^\/administration\/post\/\d+$/.test(path)) {
    return {
      title: pageTitle('종무 행정'),
      description: `${SITE_NAME} 종무 행정 게시글.`,
      path,
      noindex: true,
    };
  }

  if (/^\/news\/post\/\d+$/.test(path)) {
    return {
      title: pageTitle('공지사항'),
      description: `${SITE_NAME} 공지사항.`,
      path,
      noindex: true,
    };
  }

  if (/^\/press\/article\/\d+$/.test(path)) {
    return {
      title: pageTitle('뉴스'),
      description: `${SITE_NAME} 관련 보도 기사.`,
      path,
      noindex: true,
    };
  }

  return pages[path] ?? pages['/'];
}

export function seoForConceptPage(page: ConceptPageId): SeoMeta {
  if (page === 'intro') return seoForPathname('/');
  return seoForPathname(pathForNav(page));
}

export function seoForConceptNav(page: ConceptNavId): SeoMeta {
  return seoForPathname(pathForNav(page));
}

/** @deprecated pathname 기반 `seoForPathname` 사용 */
export function seoForRoute(route: string): SeoMeta {
  if (!route || route === 'concept') return seoForPathname('/');
  if (route.startsWith('concept/')) {
    const rest = route.slice('concept/'.length);
    if (rest.startsWith('administration/post/') || rest.startsWith('news/post/')) {
      return seoForPathname(`/${rest}`);
    }
    return seoForPathname(`/${rest}`);
  }
  return seoForPathname(`/${route}`);
}

export const SITE_SEO_DEFAULT = {
  siteName: SITE_NAME,
  description: DEFAULT_DESCRIPTION,
  locale: 'ko_KR',
  twitterCard: 'summary_large_image',
} as const;
