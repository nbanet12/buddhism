import { SITE_FACTS } from './site-facts';

/**
 * 회원 종단 가입 안내 — 불교일보 현황(8028, 2025-04 수정본)을 1차 출처로 하고
 * 가입 기사(21136, 2024-01 구버전)는 직함 제도 등 보조 출처로만 사용한다.
 * 연락처는 사이트 정책에 따라 본문에 노출하지 않는다(푸터·민원 접수로 안내).
 */

export const MEMBERSHIP_PURPOSE = {
  title: '등록 안내',
  body:
    '연합회는 불교계 대변과 불교 권익 옹호, 호국 정신 고취와 함께 종단 연합행사, 국내외 불교 종단·단체와의 교류, ' +
    '회원 상호 간 복리 증진을 추구합니다. 각 종단 발전을 위한 연대 세미나 등으로 공익 문제를 함께 풀고, ' +
    '종단 간 연합 체제를 갖춰 현안 해결에 힘을 모읍니다.',
} as const;

/** 연합회가 하는 일 (8028) */
export const MEMBERSHIP_ACTIVITIES: Array<{ n: string; title: string; body: string }> = [
  {
    n: '01',
    title: '창종·종단 등록',
    body: '창종 및 종단 등록 절차를 안내하고 등록증·임명장을 교부합니다.',
  },
  {
    n: '02',
    title: '보도·홍보',
    body: '불교일보를 통해 종단·단체 소식을 보도하고 홍보와 정보를 제공합니다.',
  },
  {
    n: '03',
    title: '세미나·회의',
    body: '본회 주최 국내외 세미나와 회의에 참여할 수 있습니다.',
  },
];

/** 가입 절차 (8028·21136 공통) */
export const MEMBERSHIP_PROCEDURE: Array<{ n: string; title: string; body: string }> = [
  {
    n: '01',
    title: '입회신청서 작성',
    body: '소정 양식의 입회신청서를 작성해 제출합니다. 양식은 사무국에서 안내드립니다.',
  },
  {
    n: '02',
    title: '회비 납부',
    body: '회비는 협찬 및 자율보시금으로 운영됩니다. 납부 방법은 접수 시 함께 안내드립니다.',
  },
  {
    n: '03',
    title: '등록 확인',
    body: '사무국 확인 후 등록이 완료되며, 등록증·임명장 교부 등 후속 절차를 진행합니다.',
  },
];

/** 회원 직함 제도 (21136 보조 출처) */
export const MEMBERSHIP_TITLES: Array<{ role: string; eligible: string }> = [
  { role: '공동회장', eligible: '각 종단 종정 예하' },
  { role: '부회장', eligible: '각 종단 총무원장 큰스님' },
];

/** 추대장·회원승려증 (8028) */
export const MEMBERSHIP_CREDENTIALS = {
  title: '추대장·회원승려증',
  body: '회원 종단 소속 스님은 추대장과 회원승려증을 신청할 수 있습니다. 신청 방법은 사무국으로 문의해 주세요.',
} as const;

/** 회원단체 수 안내 — 등록 명단과 홍보 수치 구분 */
export const MEMBERSHIP_COUNT_NOTE = {
  registered: SITE_FACTS.memberOrgCountLabel,
  body:
    `본 사이트 「회원단체 현황」은 등록 명단 기준 ${SITE_FACTS.memberOrgCountLabel}입니다. ` +
    '불교일보 현황 기사 등 홍보 자료의 가입 종단 수(235개 등)와는 집계 기준이 다르며, 공식 목록은 본 사이트 회원단체 페이지를 기준으로 합니다.',
} as const;

/** 가입 문의 폼 — 지역 선택 */
export const MEMBERSHIP_INQUIRY_BRANCHES = [
  '서울',
  '경기',
  '인천',
  '강원',
  '충북',
  '충남',
  '대전',
  '세종',
  '전북',
  '전남',
  '광주',
  '경북',
  '경남',
  '대구',
  '울산',
  '부산',
  '제주',
  '기타',
] as const;

/** 문의 안내 — 전화번호는 푸터에만 노출 */
export const MEMBERSHIP_CONTACT = {
  title: '가입 문의',
  body:
    '가입 상담과 입회신청서 양식은 사무국에서 안내드립니다. 아래 「가입 문의하기」로 내용을 남기시면 확인 후 연락드리며, ' +
    '대표 연락처는 페이지 하단에서 확인할 수 있습니다.',
  office: { name: '중부본회 사무국', address: '경기도 안성시 일죽면 주래본죽로 315-17' },
} as const;
