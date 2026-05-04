export const ADMINISTRATION_PAGE_SIZE = 15;

export type AdministrationPost = {
  no: number;
  title: string;
  author: string;
  date: string;
  views: number;
};

/** 종무 행정 게시판 더미 데이터 (23건, 글쓴이 통일: 관리자) */
export const ADMINISTRATION_POSTS: AdministrationPost[] = [
  { no: 23, title: '2026년 상반기 정기 이사회 안건 배포', author: '관리자', date: '2026.05.04', views: 412 },
  { no: 22, title: '회원단체 사업계획서 제출 마감 연장 안내', author: '관리자', date: '2026.05.03', views: 289 },
  { no: 21, title: '공동법회 준비위원회 2차 회의록', author: '관리자', date: '2026.05.02', views: 156 },
  { no: 20, title: '사무국 업무 분장 개정(안) 의견 수렴', author: '관리자', date: '2026.05.01', views: 523 },
  { no: 19, title: '불교문화교류 행사 예산 집행 지침', author: '관리자', date: '2026.04.30', views: 198 },
  { no: 18, title: '개인정보 처리방침 개정 고지', author: '관리자', date: '2026.04.29', views: 671 },
  { no: 17, title: '제출 서식: 회원단체 변경 등록 신청서', author: '관리자', date: '2026.04.28', views: 334 },
  { no: 16, title: '사회공헌 캠페인 실적 보고 양식', author: '관리자', date: '2026.04.27', views: 245 },
  { no: 15, title: '연합회 감사 일정 및 자료 제출 요청', author: '관리자', date: '2026.04.26', views: 891 },
  { no: 14, title: '교육도량 시설 점검 결과 공유', author: '관리자', date: '2026.04.25', views: 167 },
  { no: 13, title: '대외협력 협약(안) 검토 의견 회신 요청', author: '관리자', date: '2026.04.24', views: 302 },
  { no: 12, title: '비상연락망 갱신 안내 (회원단체 담당자)', author: '관리자', date: '2026.04.23', views: 445 },
  { no: 11, title: '행정 서류 전자제출 시스템 점검 공지', author: '관리자', date: '2026.04.22', views: 712 },
  { no: 10, title: '분기별 업무 보고 회의 참석 요청', author: '관리자', date: '2026.04.21', views: 223 },
  { no: 9, title: '공문 발송 양식 통일(2026년판)', author: '관리자', date: '2026.04.20', views: 556 },
  { no: 8, title: '회의실 예약 절차 변경 안내', author: '관리자', date: '2026.04.19', views: 189 },
  { no: 7, title: '자료실 정리·폐기 대상 목록(1차)', author: '관리자', date: '2026.04.18', views: 134 },
  { no: 6, title: '직원 복무규정 일부 개정 공고', author: '관리자', date: '2026.04.17', views: 967 },
  { no: 5, title: '대표회장 인사말 배포용 원고', author: '관리자', date: '2026.04.16', views: 278 },
  { no: 4, title: '국제교류 일정 조율 설문 링크', author: '관리자', date: '2026.04.15', views: 401 },
  { no: 3, title: '사무국 휴무일 안내 (석가탄신일)', author: '관리자', date: '2026.04.14', views: 823 },
  { no: 2, title: '회원단체 대표 연락처 확인 요청', author: '관리자', date: '2026.04.13', views: 512 },
  { no: 1, title: '종무 행정 게시판 운영 지침(시행)', author: '관리자', date: '2026.04.12', views: 1240 },
];
