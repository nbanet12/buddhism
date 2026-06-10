export type NewsNoticePost = {
  no: number;
  title: string;
  author: string;
  date: string;
  views: number;
  body?: string;
};

export const NEWS_NOTICE_PAGE_SIZE = 30;

/** 공식 홈페이지 개설 공지 (단일) */
export const NEWS_LAUNCH_NOTICE = {
  no: 1,
  title: '대한불교종단총연합회 공식 홈페이지 개설 안내',
  author: '관리자',
  date: '2026.06.10',
  views: 0,
  body: `사단법인 대한불교종단총연합회 공식 홈페이지가 새롭게 개설되었습니다.

본 홈페이지를 통해 연합회 소개, 조직 및 회원단체 현황, 교육·수련, 뉴스, 민원 접수, 후원 안내 등 주요 정보를 한곳에서 확인하실 수 있습니다.

회원 종단과 방문자 여러분의 많은 관심과 이용을 부탁드립니다.

대한불교종단총연합회 사무국`,
} as const;

export const NEWS_NOTICES: NewsNoticePost[] = [
  {
    no: NEWS_LAUNCH_NOTICE.no,
    title: NEWS_LAUNCH_NOTICE.title,
    author: NEWS_LAUNCH_NOTICE.author,
    date: NEWS_LAUNCH_NOTICE.date,
    views: NEWS_LAUNCH_NOTICE.views,
    body: NEWS_LAUNCH_NOTICE.body,
  },
];
