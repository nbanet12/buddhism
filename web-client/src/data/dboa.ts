/**
 * DBOA 공식 사업계획서·docs/data.md 기반 사이트 카피.
 */
import type { SiteImageId } from './site-images';
import { SITE_FACTS } from './site-facts';

export const DBOA_ORG = {
  nameKo: '대한불교종단총연합회',
  nameEn: 'Daehan Buddhist Orders Association',
  abbr: 'DBOA',
  founded: SITE_FACTS.foundedYear,
  founder: '일붕 서경보 스님',
  legalStatus: '비영리 사단법인 (문화체육관광부 소관 종교법인)',
  registered: SITE_FACTS.legalRegisteredAt,
  memberOrders: SITE_FACTS.memberOrgCountLabel,
  vision: '하나의 법향, 다양한 길',
  visionSub: '한국불교의 조화와 통합을 이끄는 중심 연합체',
  hq: '경기도 안성시 일죽면 주래본죽로 315-17 (중부본회)',
} as const;

export const DBOA_HERO = {
  eyebrow: '대한불교종단총연합회 · DBOA',
  title: '하나의 법향, 다양한 길',
  lead: '한국불교의 조화와 통합을 이끄는 중심 연합체',
  body:
    `1984년 설립 이후 전국 등록 회원단체 ${SITE_FACTS.memberOrgCountLabel}가 함께, 한국 불교의 전통과 미래를 이어 가고 있습니다.`,
} as const;

export const DBOA_SECTION_COPY = {
  history: {
    label: '연합회 소개',
    title: '대한불교종단총연합회',
    lead: '서로 다른 종단이 한 자리에 모여, 공동의 법향 아래 협력합니다.',
    body:
      `1984년 일붕 서경보 스님이 창설하신 이래, 문화체육관광부 소관 비영리 사단법인으로 등록 회원단체 ${SITE_FACTS.memberOrgCountLabel}가 참여하는 한국불교 연합 네트워크입니다.`,
    timelineTitle: '주요 연혁',
  },
  values: {
    footer: '스크롤하여 핵심 가치 보기',
  },
  initiatives: {
    title: '함께하는 추진 사업',
    lead: '문화·교육·국제 교류와 디지털 포교를 중심으로, 연합의 역량을 현장에서 실천합니다.',
  },
  vision: {
    label: '비전과 메시지',
    title: '법 안에서 하나로,',
    titleEm: '다양함 속의 조화',
    quote: '불교의 현대적 계승과 세계화를 향해, 종단과 시민 사회가 함께 걸어갑니다.',
    aside: '다름을 인정하는 화합이 한국불교의 공공성을 넓힙니다.',
  },
  exchange: {
    label: '교류와 협력',
    title: '종단을 넘어 세계와 연결합니다',
    lead: 'Global Dharma Forum과 해외 MOU, 회원 종단 공동 사업으로 불교문화의 지평을 넓힙니다.',
    chips: ['화합', '공유', '실천', '전승', '세계화'],
  },
  welfare: {
    label: '사회 공헌',
    title: '자비와 나눔으로',
    titleEm: '사회에 닿습니다',
    body: '불교자비행복기금, 환경 보존, 명상 치유 사업을 통해 생명존중·평화·나눔을 실천합니다.',
    tags: ['생명존중 · 평화 · 나눔', '시민 사회와의 소통'],
    note: '공신력 강화, 문화 포교, 대외 홍보, 재정 자립, 국제 교류를 아우르는 다섯 가지 전략으로 민간형 불교문화 플랫폼의 역할을 키워 갑니다.',
  },
  culture: {
    label: '문화 활동',
    title: '전통의 빛을',
    titleEm: '오늘의 삶으로',
    footer: '스크롤하여 활동 보기',
  },
  network: {
    label: '연합의 역사',
    title: '한국불교 연합의',
    titleEm: '발자취',
    footer: '스크롤하여 연혁 보기',
  },
  contact: {
    title: '궁금한 점이 있으시면',
    titleEm: '편하게 문의해 주세요',
    tagline: '연대는 소통에서 시작됩니다',
  },
} as const;

export const DBOA_TIMELINE: Array<{ year: string; label: string }> = [
  { year: '1984', label: '고 일붕 서경보 스님 창설' },
  { year: '1987', label: '제18차 세계불교도대회 개최' },
  { year: '1994', label: '대한불교종단총연합회로 개칭 · 국태민안 대법회 정례화' },
  { year: '2012', label: '문화체육관광부 인가 비영리 사단법인 등록' },
  { year: '2025', label: '사원총회 — 권대희 이사장 취임 (유일수 법사 퇴임)' },
  { year: '2025–2030', label: '글로벌 불교문화 플랫폼 추진' },
];

export const DBOA_CORE_VALUES: Array<{
  kicker: string;
  title: string;
  meta: string;
  body: string;
  imageId: SiteImageId;
  stat: string;
  statLabel: string;
}> = [
  {
    kicker: '화합',
    title: '종단 간 존중',
    meta: '연대의 전제',
    body: '서로 다른 전통을 존중하며, 공동 의제를 함께 논의하고 한국불교의 통합을 이끕니다.',
    imageId: 'values.harmony',
    stat: '01',
    statLabel: '화합',
  },
  {
    kicker: '공유',
    title: '문화·교육 콘텐츠',
    meta: '개방과 확산',
    body: '문화·교육·수련 콘텐츠를 열고 나눕니다. SBC 서울불교방송과 불교일보 등 미디어 네트워크로 연결합니다.',
    imageId: 'values.share',
    stat: '02',
    statLabel: '공유',
  },
  {
    kicker: '실천',
    title: '사회공헌',
    meta: '자비와 공익',
    body: '자비와 공익을 바탕으로 불교자비행복기금, 환경 보존, 명상 치유 사업을 이어 갑니다.',
    imageId: 'values.practice',
    stat: '03',
    statLabel: '실천',
  },
  {
    kicker: '전승',
    title: '불교문화 계승',
    meta: '현대적 계승',
    body: '불교문화와 수행 정신을 오늘에 맞게 이어 갑니다. 사찰문화 아카이브, 불교문화주간, 예술상 등이 그 중심입니다.',
    imageId: 'values.heritage',
    stat: '04',
    statLabel: '전승',
  },
];

export const DBOA_STRATEGIC_INITIATIVES: Array<{ tag: string; title: string; body: string; imageId: SiteImageId }> = [
  {
    tag: '문화',
    title: '불교문화 플랫폼',
    body: '불교문화주간, 예술상, 청년 명상대회, 법사 전법·찬불가 대회 등 시민이 함께하는 행사를 정례화합니다.',
    imageId: 'initiative.culture',
  },
  {
    tag: '국제',
    title: '글로벌 교류',
    body: 'Global Dharma Forum과 해외 지부, 네팔·태국·미얀마 등 불교 국가와의 MOU·문화 교류를 확대합니다.',
    imageId: 'initiative.global',
  },
  {
    tag: '미디어',
    title: '디지털 포교',
    body: '공식 웹·유튜브·SNS와 DBOA Dharma Channel로, 현대인에게 다가가는 불교 콘텐츠를 만듭니다.',
    imageId: 'initiative.media',
  },
];

export const DBOA_STATS: Array<{ value: string; label: string }> = [
  { value: '1984', label: '설립' },
  { value: SITE_FACTS.memberOrgStat, label: '등록 회원단체' },
  { value: '5', label: '대전략 추진' },
  { value: 'MOU', label: '국제 문화교류' },
  { value: 'SBC', label: '방송·언론 네트워크' },
];

export const DBOA_ROADMAP: Array<{ year: string; label: string }> = [
  { year: '2025', label: '정부 공시등록 완료 · 공식 홈페이지 · 후원회 창립' },
  { year: '2026', label: '불교문화주간 개최 · 언론 네트워크 확립' },
  { year: '2027', label: 'Global Dharma Forum · 지자체 협약 확대' },
  { year: '2028', label: '자립운영비 60% · 해외지부 2개국' },
  { year: '2029–2030', label: '국가공인 불교연합체 · DBOA 회관 건립 추진' },
];

export const DBOA_HISTORY_HIGHLIGHTS: Array<{ tag: string; title: string; body: string; imageId: SiteImageId }> = [
  {
    tag: '1987',
    title: '세계불교도대회',
    body: '제18차 세계불교도대회 개최를 계기로 연합활동의 구심점이 되었습니다.',
    imageId: 'history.congress',
  },
  {
    tag: '1994',
    title: '종단 총연합',
    body: '33개 종단 대표 3천여 명이 모여 대한불교종단총연합회로 개칭, 국태민안·국운융창 대법회를 정례화했습니다.',
    imageId: 'history.unification',
  },
  {
    tag: '2012',
    title: '사단법인 등록',
    body: '문화체육관광부 인가(민법 제32조)를 받아 비영리 사단법인으로 등록되었습니다.',
    imageId: 'history.legal',
  },
  {
    tag: '2025',
    title: '법인 임원 개편',
    body: '2025년 5월 사원총회에서 권대희 이사장이 취임하였으며, 공신력 강화·문화 포교·국제교류를 아우르는 5개년 로드맵을 이어갑니다.',
    imageId: 'history.future',
  },
];

export const DBOA_BRANCHES: Array<{ name: string; address: string }> = [
  { name: '중부본회', address: '경기도 안성시 일죽면 주래본죽로 315-17' },
  { name: '서울본회', address: '서울시 양천구 신정로7길 76' },
  { name: '경기본회', address: '경기도 용인시 처인구 백암면 박곡로208번길 24 불광사' },
  { name: '강원본회', address: '강원도 양양군 서면 설악로 2073-134 불탑사' },
  { name: '강원연수원', address: '강원도 영월군 산솔면 소미원길 540' },
];

export const DBOA_INSTITUTIONS: Array<{ title: string; body: string; meta: string }> = [
  {
    title: 'SBC 서울불교방송',
    body: '불교문화 및 법문 콘텐츠 방송 운영. DBOA Dharma Channel 등 디지털 포교를 확대합니다.',
    meta: '방송 · 법문 · 미디어',
  },
  {
    title: '불교일보',
    body: '불교계 소식과 문화 콘텐츠를 전달하는 언론 플랫폼. 대외 홍보·언론 협력의 중심입니다.',
    meta: '언론 · 보도 · 문화',
  },
  {
    title: '불교문화 아카이브',
    body: '사찰·법문·전통문화 기록 및 디지털화 사업. 사찰문화 아카이브 구축을 추진합니다.',
    meta: '기록 · 디지털 · 전승',
  },
  {
    title: 'Global Dharma Center',
    body: '국제교류 및 글로벌 포교 거점. Global Dharma Forum과 해외지부 설립을 담당합니다.',
    meta: '국제 · 포럼 · MOU',
  },
];

export const DBOA_EDUCATION_PROGRAMS: Array<{ title: string; body: string }> = [
  { title: '불교문화 교육', body: '전통 불교문화와 역사 교육, 한국의 전통문화 과정' },
  { title: '명상 프로그램', body: '현대인을 위한 마음 치유 명상, 청년명상대회 연계' },
  { title: '법사 양성 과정', body: '전법 및 수행 지도자 교육, 법사 전법 사업' },
  { title: '청년 프로그램', body: '청년 대상 웰니스·명상·철학 콘텐츠, 세대 교류 확대' },
];

export const DBOA_RETREAT_PROGRAMS: Array<{ title: string; body: string }> = [
  { title: '템플스테이형 수련', body: '도량에서의 일상 수행과 공동체 체험' },
  { title: '집중 명상 수련', body: '좌선·염불 중심의 집중 수련 프로그램' },
  { title: '힐링 웰니스', body: '명상치유·환경보존 프로젝트 연계 웰니스' },
  { title: '자연치유 수행', body: '강원연수원 등 자연 속 수행 공간 활용' },
];

export const DBOA_MEMBERSHIP_JOIN = {
  title: '회원 종단 가입·협찬 안내',
  lead: '회원 종단 가입은 입회신청서 작성 후 회비(협찬·자율보시금) 납부 절차로 진행됩니다. 상세 안내는 사무국에서 받을 수 있습니다.',
  steps: [
    '입회신청서(소정 양식) 작성',
    '회비 납부 — 협찬 및 자율보시금으로 운영',
    '사무국 문의 및 등록 확인',
  ],
} as const;

export const DBOA_JOIN_ROWS: Array<{ n: string; title: string; meta: string; label: string; href: string }> = [
  { n: '01', title: '연합회 소개 문의', meta: '설립 취지 · 비전 · 조직', label: '문의', href: '/institutions' },
  { n: '02', title: '회원 종단 협력', meta: '교류 · 공동 의제 · 대법회', label: '안내', href: '/join' },
  { n: '03', title: '문화·포교 사업', meta: '문화주간 · 예술상 · 명상대회', label: '제안', href: '/training' },
  { n: '04', title: '후원과 협찬', meta: '후원회 · 공모사업 · 문화상품', label: '보기', href: '/support' },
  { n: '05', title: '국제교류 문의', meta: 'Global Dharma Forum · MOU', label: '문의', href: '/institutions' },
  { n: '06', title: '언론·홍보', meta: 'SBC · 불교일보 · 보도자료', label: '연락', href: '/press' },
  { n: '07', title: '중부본회 사무국', meta: DBOA_ORG.hq, label: '연락', href: '/civil' },
];

export const DBOA_FOOTER = {
  address: '경기도 안성시 일죽면 주래본죽로 315-17 (중부본회)',
  phone: `${SITE_FACTS.phones.office} (${SITE_FACTS.phoneLabels.office}) · ${SITE_FACTS.phones.secretary} (${SITE_FACTS.phoneLabels.secretary})`,
  email: 'info@dboa.or.kr',
  registration: '비영리 사단법인 (문화체육관광부 소관)',
} as const;
