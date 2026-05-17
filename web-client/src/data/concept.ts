export type ConceptPageId = 'intro' | 'institutions' | 'members' | 'training' | 'administration' | 'news' | 'civil';
export type ConceptSubPageId = Exclude<ConceptPageId, 'intro'>;
export type ConceptNavId = ConceptPageId | 'support' | 'login' | 'signup' | 'admin';

export const CONCEPT_NAV: Array<{ id: ConceptNavId; label: string; group: 'landing' | 'admin' | 'civil' }> = [
  { id: 'intro', label: '연합회 소개', group: 'landing' },
  { id: 'institutions', label: '부설기관', group: 'landing' },
  { id: 'members', label: '회원단체 현황', group: 'landing' },
  { id: 'training', label: '교육 및 수련', group: 'landing' },
  { id: 'administration', label: '종무 행정', group: 'admin' },
  { id: 'news', label: '공지 및 일정', group: 'admin' },
  { id: 'civil', label: '민원', group: 'civil' },
  { id: 'support', label: '후원안내', group: 'civil' },
];

const conceptPath = (route: string) => route.replace(/^concept\/?/, '') || 'intro';

/** `#concept/administration/post/12` → 12, 그 외 null */
export function getAdministrationPostNo(route: string): number | null {
  const rest = conceptPath(route);
  const m = /^administration\/post\/(\d+)$/.exec(rest);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) ? n : null;
}

/** `#concept/news/post/12` → 12, 그 외 null */
export function getNewsPostNo(route: string): number | null {
  const rest = conceptPath(route);
  const m = /^news\/post\/(\d+)$/.exec(rest);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) ? n : null;
}

export function getConceptPage(route: string): ConceptPageId {
  const rest = conceptPath(route);
  if (/^administration\/post\/\d+$/.test(rest)) return 'administration';
  if (/^news\/post\/\d+$/.test(rest)) return 'news';
  return CONCEPT_NAV.some((item) => item.id === rest) ? (rest as ConceptPageId) : 'intro';
}

/** 고정 헤더 활성 메뉴 (page-transition 밖에서 사용) */
export function getConceptHeaderPage(route: string): ConceptNavId {
  if (route === 'support') return 'support';
  if (route === 'login') return 'login';
  if (route === 'signup') return 'signup';
  if (route === 'admin' || route.startsWith('admin/')) return 'admin';
  if (route.startsWith('concept')) return getConceptPage(route);
  return 'intro';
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
    title: '전국 230여 개 종단과 불교문화단체',
    description:
      '1984년 설립 이후 한국불교 최대 규모의 연합 네트워크로 성장하였으며, 종단 간 교류·협력·공동 법회를 이어가고 있습니다.',
    listLabel: '회원단체 목록',
    actionLabel: '상세',
    cards: [
      { title: '회원 종단', body: '전국 230여 개 불교 종단 및 불교문화단체가 참여합니다.' },
      { title: '공동 법회', body: '국태민안·국운융창·남북평화통일 기원 대법회를 정례적으로 봉행합니다.' },
      { title: '연합 체제', body: '총재·이사장·사무총장·사무국과 문화·홍보·국제·청년 위원회를 운영합니다.' },
    ],
    rows: [
      { title: '종단 연합 네트워크', meta: '230+ 회원 종단' },
      { title: '중부본회', meta: '경기도 안성시 일죽면' },
      { title: '강원연수원', meta: '영월군 · SBC·불교일보 연수원' },
      { title: '서울·경기·강원 본회', meta: '전국 지부 운영' },
    ],
  },
  training: {
    kicker: '교육 및 수련',
    title: '배움으로 이어지는 수행과 지혜',
    description:
      '불교문화 교육, 명상, 법사 양성, 청년 프로그램과 템플스테이·집중 수련 등 현대인을 위한 교육·수련을 안내합니다.',
    listLabel: '프로그램',
    actionLabel: '신청',
    cards: [
      { title: '불교문화 교육', body: '전통 불교문화와 역사, 한국의 전통문화 과정' },
      { title: '명상 프로그램', body: '현대인을 위한 마음 치유 명상, 청년명상대회 연계' },
      { title: '법사·청년', body: '전법·수행 지도자 교육, 청년 웰니스·철학 콘텐츠' },
    ],
    rows: [
      { title: '불교문화 교육', meta: '전통문화 · 역사' },
      { title: '명상·웰니스', meta: '치유 · 청년' },
      { title: '템플스테이·집중 수련', meta: '강원연수원 · 도량' },
      { title: '법사 양성', meta: '전법 · 수행 지도' },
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
    kicker: '공지 및 일정',
    title: '공지사항과 행사 일정',
    description: '연합회 공지·안내는 게시판에서 확인하고, 주요 행사는 달력에서 일정을 살펴볼 수 있습니다.',
    listLabel: '공지 목록',
    actionLabel: '읽기',
    cards: [],
    rows: [],
  },
  civil: {
    kicker: '민원 접수',
    title: '문의와 민원을 접수하는 페이지',
    description: '방문자가 행정 문의, 회원단체 문의, 교육 문의 등을 남길 수 있는 접수 화면입니다.',
    listLabel: '민원',
    actionLabel: '접수',
    cards: [],
    rows: [],
  },
};
