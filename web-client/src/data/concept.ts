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
    title: '연합회의 활동을 확장하는 부설기관',
    description: '교육, 문화, 교류, 사회공헌을 담당하는 부설기관 정보를 페이지 단위로 안내합니다.',
    listLabel: '기관 현황',
    actionLabel: '보기',
    cards: [
      { title: '문화 교류 기관', body: '전통문화와 현대적 소통을 연결하는 사업을 운영합니다.' },
      { title: '교육 지원 기관', body: '회원 종단과 대중을 위한 교육 프로그램을 기획합니다.' },
      { title: '사회공헌 기관', body: '자비행과 대사회 활동을 공동 사업으로 확장합니다.' },
    ],
    rows: [
      { title: '전통문화 교류센터', meta: '문화행사 · 전시 · 포럼' },
      { title: '불교교육 협력원', meta: '강좌 · 수련 · 교재 개발' },
      { title: '사회공헌 지원단', meta: '나눔 · 캠페인 · 재난 지원' },
    ],
  },
  members: {
    kicker: '회원단체 현황',
    title: '회원단체와 종단 네트워크',
    description: '회원 종단 및 협력 단체의 현황을 한눈에 확인할 수 있는 페이지입니다.',
    listLabel: '회원단체 목록',
    actionLabel: '상세',
    cards: [
      { title: '종단별 현황', body: '각 종단의 기본 정보와 참여 현황을 정리합니다.' },
      { title: '협력 네트워크', body: '공동 사업과 행사 참여 단체를 연결합니다.' },
      { title: '자료 관리', body: '회원 정보와 변경 이력을 관리할 수 있는 구조입니다.' },
    ],
    rows: [
      { title: '회원 종단 A', meta: '전통문화 · 교육 협력' },
      { title: '회원 종단 B', meta: '공동 법회 · 포럼 참여' },
      { title: '협력 단체 C', meta: '사회공헌 · 캠페인' },
    ],
  },
  training: {
    kicker: '교육 및 수련',
    title: '교육과 수련 프로그램 안내',
    description: '정기 교육, 집중 수련, 청년 프로그램 등 참여형 콘텐츠를 페이지로 안내합니다.',
    listLabel: '프로그램',
    actionLabel: '신청',
    cards: [
      { title: '정기 교육', body: '불교 이해와 종단 협력 사업을 위한 정기 강좌입니다.' },
      { title: '집중 수련', body: '수행과 공동체 경험을 중심으로 구성된 수련 과정입니다.' },
      { title: '청년 프로그램', body: '다음 세대와 연결되는 체험형 교육 프로그램입니다.' },
    ],
    rows: [
      { title: '입문 교육 과정', meta: '월 1회 · 온라인/오프라인' },
      { title: '공동 수련 캠프', meta: '분기별 · 2박 3일' },
      { title: '청년 문화학교', meta: '상시 모집 · 워크숍' },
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
