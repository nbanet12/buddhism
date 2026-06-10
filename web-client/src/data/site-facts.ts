/**
 * 공식·DB·org_list.md 기준 사이트 수치·연락처.
 * (불교일보 현황 235·사업계획서 230여 표기와 달리, 등록 명단은 184개)
 */
export const SITE_FACTS = {
  memberOrgCount: 184,
  memberOrgCountLabel: '184개',
  memberOrgStat: '184',
  /** 회원단체 페이지 각주 — 홍보 수치와 구분 */
  memberOrgCountNote:
    '본 사이트 목록은 등록 명단 기준입니다. 불교일보 현황(235개)·사업계획서(230여 개) 등 홍보 자료는 가입·홍보 기준 수치를 표기할 수 있습니다.',
  foundedYear: 1984,
  legalRegisteredAt: '2012년 3월 2일',
  unificationYear: 1994,
  unificationOrdersAtEvent: 33,
  phones: {
    office: '010-9015-9954',
    secretary: '010-2365-9955',
  },
  phoneLabels: {
    office: '기관지·문의',
    secretary: '사무총장',
  },
} as const;
