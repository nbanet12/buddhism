/**
 * 조직·임원 — 불교일보 22044(2025-05-28), 8028(2025-04-01) 기준.
 * 법인 이사회와 명예·사무 직함은 별도 체계로 구분한다.
 */
export interface LeadershipMember {
  role: string;
  name: string;
  note?: string;
}

export interface AffiliateOrg {
  name: string;
  leader: string;
}

export const DBOA_LEADERSHIP = {
  legalBoard: {
    title: '사단법인 이사회',
    source: '불교일보 공고 (2025-05-28)',
    members: [
      { role: '이사장', name: '권대희' },
      { role: '이사', name: '서진호' },
      { role: '이사', name: '윤성애' },
      { role: '이사', name: '유영준', note: '사무국장 겸임' },
      { role: '이사', name: '최태정' },
    ] satisfies LeadershipMember[],
  },
  operations: {
    title: '사무국',
    source: '불교일보 현항 (2025-04-01)',
    members: [
      { role: '사무총장', name: '지장 스님' },
      { role: '사무국장', name: '유영준', note: '이사 겸임' },
      { role: '실무의장', name: '동현 스님' },
      { role: '협력의장', name: '보현 김경아' },
    ] satisfies LeadershipMember[],
  },
  honorific: {
    title: '법왕청·연합 명예 직함',
    source: '불교일보 현항 (2025-04-01)',
    members: [
      { role: '명예총재', name: '만공 대종사' },
      { role: '총재', name: '법장 대종사' },
      { role: '상임부총재', name: '지일 대종사' },
      { role: '부총재', name: '오심·정안 대종사' },
      { role: '명예회장', name: '법일 대종사' },
      { role: '명예부회장', name: '법현 대종사' },
      { role: '이사장 겸 회장', name: '법왕청장 태조 법천 대종사' },
      { role: '상임부회장', name: '정치 대종사' },
      { role: '부회장', name: '불광·조국·지승·양산·청산 대종사' },
    ] satisfies LeadershipMember[],
  },
  affiliates: {
    title: '산하·부설 단체',
    source: '불교일보 현항 (2025-04-01)',
    orgs: [
      { name: '전통불교작법보존회', leader: '정안 대종사' },
      { name: '한국불교포교회', leader: '정치 대종사' },
      { name: '광부의 한소리 보존회', leader: '이희진' },
      { name: '전통불교문화예술보존회', leader: '김도영' },
      { name: '대한불교염불예술종', leader: '김정안' },
      { name: '불교예술인협회', leader: '유영준' },
      { name: '대한불교문화예술협회', leader: '이춘섭' },
      { name: '한국불교전법포교단', leader: '김은종' },
      { name: '재단법인 한국불교태고원종', leader: '김태진' },
      { name: '대한불교전통미술협회', leader: '여천 대종사' },
    ] satisfies AffiliateOrg[],
  },
  disclaimer:
    '법인 이사회(사단법인)와 법왕청·연합 명예 직함은 별도 체계일 수 있습니다. 임원 변경·퇴임 등 공식 공고는 뉴스 메뉴에서 확인할 수 있습니다.',
} as const;

/** 불교일보 원문 idxno — 목록 displayNo는 API에서 게재일 순으로 계산 */
export const DBOA_PRESS_SOURCE_IDXNO = {
  shareholdersMeeting: 22044,
} as const;

