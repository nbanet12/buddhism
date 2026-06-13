import type { SiteImageId } from './site-images';

export type SiteImagePreviewLayout =
  | 'hero'
  | 'split'
  | 'stack-card'
  | 'initiative'
  | 'bento'
  | 'quote'
  | 'gallery'
  | 'certificate'
  | 'page-hero'
  | 'foundation'
  | 'activity';

export type SiteImageMeta = {
  page: string;
  pagePath?: string;
  section: string;
  placement: string;
  layout: SiteImagePreviewLayout;
};

export const SITE_IMAGE_META: Record<SiteImageId, SiteImageMeta> = {
  'hero.cover': {
    page: '메인',
    section: '01 연합회 소개',
    placement: '히어로 영역 오른쪽 대형 비주얼 (현재 비표시)',
    layout: 'hero',
  },
  'history.temple': {
    page: '메인',
    section: '02 DBOA 소개',
    placement: '왼쪽 사찰·도량 이미지',
    layout: 'split',
  },
  'values.harmony': {
    page: '메인',
    section: '03 핵심 가치',
    placement: '화합 카드 이미지',
    layout: 'stack-card',
  },
  'values.share': {
    page: '메인',
    section: '03 핵심 가치',
    placement: '공유 카드 이미지',
    layout: 'stack-card',
  },
  'values.practice': {
    page: '메인',
    section: '03 핵심 가치',
    placement: '실천 카드 이미지',
    layout: 'stack-card',
  },
  'values.heritage': {
    page: '메인',
    section: '03 핵심 가치',
    placement: '전승 카드 이미지',
    layout: 'stack-card',
  },
  'initiative.culture': {
    page: '메인',
    section: '04 추진 사업',
    placement: '문화 사업 카드',
    layout: 'initiative',
  },
  'initiative.global': {
    page: '메인',
    section: '04 추진 사업',
    placement: '글로벌 교류 카드',
    layout: 'initiative',
  },
  'initiative.media': {
    page: '메인',
    section: '04 추진 사업',
    placement: '디지털 포교 카드',
    layout: 'initiative',
  },
  'vision.exchange': {
    page: '메인',
    section: '05 비전',
    placement: '벤토 그리드 대형 이미지',
    layout: 'bento',
  },
  'vision.mini': {
    page: '메인',
    section: '05 비전',
    placement: '벤토 미니 카드 배경',
    layout: 'bento',
  },
  'welfare.campaign': {
    page: '메인',
    section: '07 사회 공헌',
    placement: '캠페인 인용 섹션 왼쪽 이미지',
    layout: 'quote',
  },
  'culture.week': {
    page: '메인',
    section: '08 문화 활동',
    placement: '불교문화주간 갤러리 카드',
    layout: 'gallery',
  },
  'culture.meditation': {
    page: '메인',
    section: '08 문화 활동',
    placement: '청년명상대회 갤러리 카드',
    layout: 'gallery',
  },
  'culture.archive': {
    page: '메인',
    section: '08 문화 활동',
    placement: '사찰문화 아카이브 갤러리 카드',
    layout: 'gallery',
  },
  'history.congress': {
    page: '메인',
    section: '09 연합 역사',
    placement: '세계불교도대회 연혁 카드',
    layout: 'stack-card',
  },
  'history.unification': {
    page: '메인',
    section: '09 연합 역사',
    placement: '종단 총연합 연혁 카드',
    layout: 'stack-card',
  },
  'history.legal': {
    page: '메인',
    section: '09 연합 역사',
    placement: '사단법인 등록 연혁 카드',
    layout: 'stack-card',
  },
  'history.future': {
    page: '메인',
    section: '09 연합 역사',
    placement: '글로벌 플랫폼 비전 연혁 카드',
    layout: 'stack-card',
  },
  'foundation.detail': {
    page: '부설기관',
    pagePath: '/institutions',
    section: '복지재단 상세',
    placement: '재단 소개 본문 옆 비주얼',
    layout: 'foundation',
  },
  'certificate.seon': {
    page: '교육·수련',
    pagePath: '/training',
    section: '수료·법계 과정',
    placement: '선법 수료 증서',
    layout: 'certificate',
  },
  'certificate.jung': {
    page: '교육·수련',
    pagePath: '/training',
    section: '수료·법계 과정',
    placement: '중법 수료 증서',
    layout: 'certificate',
  },
  'certificate.dae': {
    page: '교육·수련',
    pagePath: '/training',
    section: '수료·법계 과정',
    placement: '대법 수료 증서',
    layout: 'certificate',
  },
  'certificate.seung': {
    page: '교육·수련',
    pagePath: '/training',
    section: '수료·법계 과정',
    placement: '승법 수료 증서',
    layout: 'certificate',
  },
  'certificate.jong': {
    page: '교육·수련',
    pagePath: '/training',
    section: '수료·법계 과정',
    placement: '종사 수료 증서',
    layout: 'certificate',
  },
  'training.act-1': {
    page: '교육·수련',
    pagePath: '/training',
    section: '주요 교육 및 문화 활동',
    placement: '국제문화교류 행사 카드',
    layout: 'activity',
  },
  'training.act-2': {
    page: '교육·수련',
    pagePath: '/training',
    section: '주요 교육 및 문화 활동',
    placement: '전통문화 체험 실습 교육 카드',
    layout: 'activity',
  },
  'training.act-3': {
    page: '교육·수련',
    pagePath: '/training',
    section: '주요 교육 및 문화 활동',
    placement: '불교교육 강좌 운영 카드',
    layout: 'activity',
  },
  'training.act-4': {
    page: '교육·수련',
    pagePath: '/training',
    section: '주요 교육 및 문화 활동',
    placement: '법사 전법·찬불가 행사 카드',
    layout: 'activity',
  },
  'page.members': {
    page: '회원단체',
    pagePath: '/members',
    section: '서브페이지 히어로',
    placement: '상단 히어로 비주얼 (선택 시)',
    layout: 'page-hero',
  },
  'page.training': {
    page: '교육·수련',
    pagePath: '/training',
    section: '서브페이지 히어로',
    placement: '상단 히어로 비주얼 (선택 시)',
    layout: 'page-hero',
  },
  'page.press': {
    page: '뉴스',
    pagePath: '/press',
    section: '서브페이지 히어로',
    placement: '상단 히어로 비주얼 (선택 시)',
    layout: 'page-hero',
  },
  'page.civil': {
    page: '민원',
    pagePath: '/civil',
    section: '서브페이지 히어로',
    placement: '상단 히어로 비주얼 (선택 시)',
    layout: 'page-hero',
  },
  'page.support': {
    page: '후원',
    pagePath: '/support',
    section: '서브페이지 히어로',
    placement: '상단 히어로 비주얼 (선택 시)',
    layout: 'page-hero',
  },
  'page.join': {
    page: '가입 안내',
    pagePath: '/join',
    section: '서브페이지 히어로',
    placement: '상단 히어로 비주얼 (선택 시)',
    layout: 'page-hero',
  },
  'page.news': {
    page: '공지사항',
    pagePath: '/news',
    section: '서브페이지 히어로',
    placement: '상단 히어로 비주얼 (선택 시)',
    layout: 'page-hero',
  },
  'page.administration': {
    page: '종무 행정',
    pagePath: '/administration',
    section: '서브페이지 히어로',
    placement: '상단 히어로 비주얼 (선택 시)',
    layout: 'page-hero',
  },
};

export const SITE_IMAGE_GROUPS: Array<{ page: string; ids: SiteImageId[] }> = [
  {
    page: '메인 랜딩',
    ids: [
      'hero.cover',
      'history.temple',
      'values.harmony',
      'values.share',
      'values.practice',
      'values.heritage',
      'initiative.culture',
      'initiative.global',
      'initiative.media',
      'vision.exchange',
      'vision.mini',
      'welfare.campaign',
      'culture.week',
      'culture.meditation',
      'culture.archive',
      'history.congress',
      'history.unification',
      'history.legal',
      'history.future',
    ],
  },
  {
    page: '교육·수련',
    ids: [
      'page.training',
      'training.act-1',
      'training.act-2',
      'training.act-3',
      'training.act-4',
      'certificate.seon',
      'certificate.jung',
      'certificate.dae',
      'certificate.seung',
      'certificate.jong',
    ],
  },
  {
    page: '부설기관',
    ids: ['foundation.detail'],
  },
  {
    page: '서브페이지 히어로',
    ids: [
      'page.members',
      'page.press',
      'page.civil',
      'page.support',
      'page.join',
      'page.news',
      'page.administration',
    ],
  },
];
