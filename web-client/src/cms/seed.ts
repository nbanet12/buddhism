import { ADMINISTRATION_POSTS } from '../data/administration-posts';
import { NEWS_LAUNCH_NOTICE, NEWS_NOTICES } from '../data/news-notices';
import type { SiteImageId } from '../data/site-images';
import { TRAINING_CONTENT } from '../data/training';
import type { CmsSnapshot, FoundationContent } from './types';

const DEFAULT_ADMIN_BODY = `연합회 사무국에서는 회의록·공문·업무 안내 자료를 전자 게시판을 통해 배포합니다. 공지의 성격에 따라 열람 범위와 보관 기간이 달라질 수 있으며, 중요 안내는 회원단체 담당자에게 별도 연락이 갈 수 있습니다.

첨부가 있는 경우 본문 하단 또는 별도 링크로 제공되며, 기한이 있는 서식은 마감일 전 제출을 권장합니다. 불교의 자비와 중도 정신을 바탕으로, 투명한 행정과 회원 종단 간 신뢰를 높이는 데 목적이 있습니다.`;

const MEMBER_SEED: Array<Omit<import('./types').MemberGroup, 'id'>> = [
  { branch: '서울', name: '서울불교문화연합회', representative: '혜광', address: '서울특별시 종로구 연화길 12' },
  { branch: '서울', name: '대한전통불교회', representative: '무진', address: '서울특별시 중구 연합길 45' },
  { branch: '경기', name: '경기불교종단협의회', representative: '원각', address: '경기도 수원시 팔달구 화합로 88' },
  { branch: '경기', name: '경기남부불교문화원', representative: '지안', address: '경기도 성남시 분당구 화합로 21' },
  { branch: '강원', name: '강원불교교류회', representative: '보현', address: '강원특별자치도 춘천시 산문로 9' },
  { branch: '충북', name: '충북불교전통문화회', representative: '법륜', address: '충청북도 청주시 상당구 연등길 17' },
  { branch: '충남', name: '충남불교종무협회', representative: '도림', address: '충청남도 공주시 백제문화로 32' },
  { branch: '대전', name: '대전불교연합포교회', representative: '선우', address: '대전광역시 중구 수행로 14' },
  { branch: '전북', name: '전북불교문화진흥회', representative: '현담', address: '전북특별자치도 전주시 완산구 한지로 77' },
  { branch: '전남', name: '전남불교교류협의회', representative: '여명', address: '전라남도 순천시 정원로 28' },
  { branch: '광주', name: '광주불교문화연대', representative: '성원', address: '광주광역시 동구 무등로 51' },
  { branch: '경북', name: '경북불교전통보존회', representative: '법성', address: '경상북도 경주시 불국로 103' },
  { branch: '경남', name: '경남불교종단연합회', representative: '청암', address: '경상남도 창원시 의창구 연화로 64' },
  { branch: '대구', name: '대구불교문화교류원', representative: '지혜', address: '대구광역시 중구 달구벌대로 120' },
  { branch: '부산', name: '부산불교사회문화회', representative: '해인', address: '부산광역시 금정구 범어사로 18' },
  { branch: '울산', name: '울산불교교화협회', representative: '선명', address: '울산광역시 남구 태화로 37' },
  { branch: '인천', name: '인천불교종단협력회', representative: '도연', address: '인천광역시 미추홀구 해안로 42' },
  { branch: '제주', name: '제주불교문화연합', representative: '관음', address: '제주특별자치도 제주시 오름로 11' },
  { branch: '서울', name: '한국선문화연구회', representative: '혜안', address: '서울특별시 마포구 공덕로 39' },
  { branch: '경기', name: '수도권불교복지협의회', representative: '대원', address: '경기도 고양시 덕양구 자비로 56' },
  { branch: '강원', name: '영동불교문화회', representative: '법향', address: '강원특별자치도 강릉시 솔향로 22' },
  { branch: '충북', name: '중부불교교육협회', representative: '원명', address: '충청북도 충주시 중앙탑로 60' },
  { branch: '충남', name: '서해불교문화연대', representative: '묘광', address: '충청남도 서산시 해미로 93' },
  { branch: '대전', name: '대전종교문화교류회', representative: '정운', address: '대전광역시 서구 둔산로 27' },
  { branch: '전북', name: '호남불교복지회', representative: '연담', address: '전북특별자치도 익산시 미륵로 71' },
  { branch: '전남', name: '남도불교문화보존회', representative: '법운', address: '전라남도 목포시 유달로 35' },
  { branch: '경북', name: '동해불교종단협의회', representative: '해월', address: '경상북도 포항시 북구 영일로 84' },
  { branch: '경남', name: '남해불교교류원', representative: '선재', address: '경상남도 진주시 촉석로 19' },
  { branch: '부산', name: '부산항불교문화회', representative: '혜문', address: '부산광역시 동구 중앙대로 66' },
  { branch: '제주', name: '탐라불교문화진흥회', representative: '보리', address: '제주특별자치도 서귀포시 일주동로 48' },
];

const FOUNDATION_SEED: FoundationContent = {
  introParagraphs: [
    '세계불교연맹복지재단은 불교의 자비와 상생 정신을 현대적인 복지 사업으로 확장하기 위해 설립된 부설 복지 법인입니다. 지역사회 돌봄, 취약계층 생활 지원, 문화 복지 프로그램, 긴급 구호 사업을 중심으로 종단과 시민사회를 연결하는 공공적 역할을 수행합니다.',
    '재단은 단순한 후원 창구를 넘어 사업 기획, 현장 운영, 참여 단체 협력, 결과 보고까지 이어지는 체계를 갖추고 있습니다.',
  ],
  programTitle: '자비와 나눔으로 지역사회에 닿습니다',
  programBody:
    '불교자비행복기금 조성, 환경 보존, 명상 치유 프로젝트를 통해 생명존중·평화·나눔을 실천합니다. 취약계층 생활 지원, 문화 복지 프로그램, 긴급 구호 사업을 중심으로 종단과 시민사회를 연결합니다.',
  fields: [
    { label: '법인명', value: '사회복지법인 세계불교연맹복지재단' },
    { label: '설립허가', value: '보건복지부 인가 (비영리 사회복지법인)' },
    { label: '소재지', value: '서울특별시 종로구 연화길 108, 복지재단 사무국' },
    { label: '설립목적', value: '불교의 자비 정신을 바탕으로 지역사회 복지, 취약계층 지원, 문화 나눔 사업을 수행합니다.' },
    { label: '법인등록번호', value: '110121-0000000' },
    { label: '고유번호', value: '000-82-00000' },
  ],
};

function uid(): string {
  return crypto.randomUUID();
}

export function createSeedSnapshot(): CmsSnapshot {
  return {
    version: 1,
    newsPosts: NEWS_NOTICES.map((p) => ({
      id: uid(),
      no: p.no,
      title: p.title,
      author: p.author,
      date: p.date,
      views: p.views,
      body: p.body ?? NEWS_LAUNCH_NOTICE.body,
    })),
    administrationPosts: ADMINISTRATION_POSTS.map((p) => ({
      id: uid(),
      no: p.no,
      title: p.title,
      author: p.author,
      date: p.date,
      views: p.views,
      body: DEFAULT_ADMIN_BODY,
    })),
    calendarEvents: [],
    memberGroups: MEMBER_SEED.map((m) => ({ id: uid(), ...m })),
    foundation: FOUNDATION_SEED,
    sponsors: [
      '사단법인 한국불교조계종',
      '사단법인 한국전통민족종교총연합회',
      '사단법인 한국전통문화무교협회',
      '종교세계신문사',
    ],
    training: TRAINING_CONTENT,
    siteImages: {},
  };
}

export function calendarEventsToMap(events: CmsSnapshot['calendarEvents']): Record<string, string[]> {
  const map: Record<string, string[]> = {};
  for (const e of events) {
    if (!map[e.date]) map[e.date] = [];
    map[e.date].push(e.title);
  }
  return map;
}
