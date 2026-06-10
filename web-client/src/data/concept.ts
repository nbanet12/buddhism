import { normalizePathname } from '../lib/routes';
import { SITE_FACTS } from './site-facts';

export type ConceptPageId =
  | 'intro'
  | 'institutions'
  | 'members'
  | 'training'
  | 'administration'
  | 'news'
  | 'press'
  | 'civil';
export type ConceptSubPageId = Exclude<ConceptPageId, 'intro'>;
export type ConceptNavId = ConceptPageId | 'join' | 'support' | 'login' | 'signup' | 'admin';

export const CONCEPT_NAV: Array<{ id: ConceptNavId; label: string; group: 'landing' | 'admin' | 'civil' }> = [
  { id: 'intro', label: '연합회 소개', group: 'landing' },
  // { id: 'institutions', label: '부설기관', group: 'landing' },
  { id: 'members', label: '회원단체 현황', group: 'landing' },
  { id: 'training', label: '교육 및 수련', group: 'landing' },
  { id: 'press', label: '뉴스', group: 'landing' },
  { id: 'administration', label: '종무 행정', group: 'admin' },
  { id: 'news', label: '공지사항', group: 'admin' },
  { id: 'join', label: '가입 안내', group: 'civil' },
  { id: 'civil', label: '민원', group: 'civil' },
  { id: 'support', label: '후원안내', group: 'civil' },
];

/** `/administration/post/12` → 12, 그 외 null */
export function getAdministrationPostNo(pathname: string): number | null {
  const m = /^\/administration\/post\/(\d+)$/.exec(normalizePathname(pathname));
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) ? n : null;
}

/** `/news/post/12` → 12, 그 외 null */
export function getNewsPostNo(pathname: string): number | null {
  const m = /^\/news\/post\/(\d+)$/.exec(normalizePathname(pathname));
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) ? n : null;
}

/** `/press/article/3` → 3 (게재일 순 번호), 그 외 null */
export function getPressArticleNo(pathname: string): number | null {
  const m = /^\/press\/article\/(\d+)$/.exec(normalizePathname(pathname));
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) ? n : null;
}

export function getConceptPage(pathname: string): ConceptPageId {
  const path = normalizePathname(pathname);
  if (path === '/' || path === '/intro') return 'intro';
  if (/^\/administration\/post\/\d+$/.test(path)) return 'administration';
  if (/^\/news\/post\/\d+$/.test(path)) return 'news';
  if (/^\/press\/article\/\d+$/.test(path)) return 'press';
  const segment = path.slice(1);
  return CONCEPT_NAV.some((item) => item.id === segment) ? (segment as ConceptPageId) : 'intro';
}

/** 고정 헤더 활성 메뉴 (page-transition 밖에서 사용) */
export function getConceptHeaderPage(pathname: string): ConceptNavId {
  const path = normalizePathname(pathname);
  if (path === '/join') return 'join';
  if (path === '/support') return 'support';
  if (path === '/login') return 'login';
  if (path === '/signup') return 'signup';
  if (path === '/admin' || path.startsWith('/admin/')) return 'admin';
  return getConceptPage(pathname);
}

export interface ConceptPageContent {
  kicker: string;
  title: string;
  description: string;
  listLabel: string;
  actionLabel: string;
  cards: Array<{ title: string; body: string }>;
  rows: Array<{ title: string; meta: string }>;
}

export const CONCEPT_PAGE_CONTENT: Record<ConceptSubPageId, ConceptPageContent> = {
  institutions: {
    kicker: '부설기관',
    title: '불교문화와 수행, 교육, 미디어를 연결하는 DBOA 네트워크',
    description:
      'SBC 서울불교방송·불교일보·문화 아카이브·Global Dharma Center 등 연합회 산하 기관과 미디어 네트워크를 안내합니다.',
    listLabel: '기관 현황',
    actionLabel: '보기',
    cards: [
      {
        title: 'SBC 서울불교방송',
        body: '불교문화 및 법문 콘텐츠 방송, DBOA Dharma Channel 등 디지털 포교를 운영합니다.',
      },
      { title: '불교일보', body: '불교계 소식과 문화 콘텐츠를 전달하는 언론·홍보 플랫폼입니다.' },
      { title: '불교문화 아카이브', body: '사찰·법문·전통문화 기록 및 디지털화 사업을 추진합니다.' },
    ],
    rows: [
      { title: 'SBC 서울불교방송', meta: '방송 · 법문 · Dharma Channel' },
      { title: '불교일보', meta: '언론 · 보도 · 문화' },
      { title: 'Global Dharma Center', meta: '국제교류 · 포럼 · 해외지부' },
      { title: '불교문화 아카이브', meta: '기록 · 디지털 · 전승' },
    ],
  },
  members: {
    kicker: '회원단체 현황',
    title: `전국 ${SITE_FACTS.memberOrgCountLabel} 등록 회원단체`,
    description:
      `${SITE_FACTS.foundedYear}년 설립, ${SITE_FACTS.unificationYear}년 ${SITE_FACTS.unificationOrdersAtEvent}개 종단 대표가 개칭한 이래 종단 간 교류·협력·공동 법회를 이어가고 있습니다. ${SITE_FACTS.memberOrgCountNote}`,
    listLabel: '회원단체 목록',
    actionLabel: '상세',
    cards: [
      {
        title: '회원 종단',
        body: `등록 명단 기준 전국 ${SITE_FACTS.memberOrgCountLabel} 불교 종단·문화단체가 참여합니다.`,
      },
      { title: '공동 법회', body: '국태민안·국운융창·남북평화통일 기원 대법회를 정례적으로 봉행합니다.' },
      {
        title: '연합 체제',
        body: '법인 이사장 권대희, 사무총장 지장 스님, 사무국장 유영준과 문화·홍보·국제·청년 위원회가 연합을 운영합니다.',
      },
    ],
    rows: [
      { title: '종단 연합 네트워크', meta: `${SITE_FACTS.memberOrgCountLabel} 등록 회원단체` },
      { title: '중부본회', meta: '경기도 안성시 일죽면' },
      { title: '강원연수원', meta: '영월군 · SBC·불교일보 연수원' },
      { title: '서울·경기·강원 본회', meta: '전국 지부 운영' },
    ],
  },
  training: {
    kicker: '교육 및 수련',
    title: '배움으로 이어지는 수행과 지혜',
    description:
      '불교교육 강좌, 문화·포교 사업, 법계 과정을 안내합니다. 사교교원 대법당 정규 강좌와 연합 교육·문화 행사를 확인할 수 있습니다.',
    listLabel: '프로그램',
    actionLabel: '신청',
    cards: [
      { title: '불교교육 강좌', body: '불교학·미술·사상·전통문화 1년 과정' },
      { title: '문화·포교 사업', body: '문화주간, 명상대회, 법사 전법, 찬불가 대회' },
      { title: '법계·수료', body: '선법·중법·대법·승법·종사 단계별 과정' },
    ],
    rows: [
      { title: '정규 강좌', meta: '사교교원 대법당' },
      { title: '문화·명상', meta: '문화주간 · 명상대회' },
      { title: '법사·전법', meta: '전법 · 찬불가' },
      { title: '산하 단체', meta: '법사대학 · 포교회' },
    ],
  },
  administration: {
    kicker: '종무 행정',
    title: '종무 행정 게시판',
    description: '행정 문서, 회의 안내, 업무 공지 등 관리자가 작성하고 게시하는 영역입니다.',
    listLabel: '행정 게시 목록',
    actionLabel: '열람',
    cards: [],
    rows: [],
  },
  news: {
    kicker: '공지사항',
    title: '공지사항',
    description: '연합회 공지와 안내를 확인할 수 있습니다.',
    listLabel: '공지 목록',
    actionLabel: '읽기',
    cards: [],
    rows: [],
  },
  press: {
    kicker: '뉴스',
    title: '연합회 관련 보도',
    description: '연합회·종단 관련 보도를 모아 확인할 수 있습니다.',
    listLabel: '기사 목록',
    actionLabel: '읽기',
    cards: [],
    rows: [],
  },
  civil: {
    kicker: '민원 접수',
    title: '문의와 민원을 접수하는 페이지',
    description:
      '행정·회원단체·교육·수련 관련 문의를 접수합니다. 접수된 민원은 사무국에서 확인·처리합니다.',
    listLabel: '민원',
    actionLabel: '접수',
    cards: [],
    rows: [],
  },
};
