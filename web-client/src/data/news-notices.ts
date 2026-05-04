export type NewsNoticePost = {
  no: number;
  title: string;
  author: string;
  date: string;
  views: number;
};

export const NEWS_NOTICE_PAGE_SIZE = 30;

const SEED_TITLES = [
  '연합회 사무국 휴무 안내',
  '회원단체 대표 연락처 일괄 확인 요청',
  '공동법회 일정 사전 공지',
  '봉사활동 신청 기간 안내',
  '총회 안건 배포 및 의견 수렴',
  '홈페이지 점검에 따른 일시 중단',
  '문화교류 행사 참가 신청',
  '자료 제출 양식 개정 안내',
  '사회공헌 캠페인 후원 안내',
  '국제교류 일정 조율 설문',
];

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

/** 공지사항 더미 34건 (글쓴이 관리자 고정, 번호 34→1) */
export const NEWS_NOTICES: NewsNoticePost[] = Array.from({ length: 34 }, (_, i) => {
  const no = 34 - i;
  const base = SEED_TITLES[i % SEED_TITLES.length];
  const title = i < SEED_TITLES.length ? base : `${base} (${no}호)`;
  const day = (i % 26) + 1;
  const month = 5 - Math.floor(i / 12);
  const safeMonth = Math.max(3, Math.min(5, month));
  return {
    no,
    title,
    author: '관리자',
    date: `2026.${pad2(safeMonth)}.${pad2(day)}`,
    views: 180 + ((no * 97) % 4200),
  };
});
