# 랜딩 클라이언트 더미 데이터 정리

현재 화면에 표시되는 데이터 중 **실제 API·CMS 연동 전 임시로 사용 중인 항목**을 정리합니다.

> **관리자 콘솔 (`#admin`)** 에서 아래 CMS 항목을 편집할 수 있습니다. 저장 즉시 사이트에 반영됩니다 (localStorage `interactive.cms.v1`). 백엔드 API 연동 시 `web-client/src/cms/store.ts`를 API 클라이언트로 교체하면 됩니다.
공식 문안은 `DBOA_Business_Plan_Official.pdf`, `DBOA_Internal_Strategy_Plan.pdf`, `docs/data.md`를 기준으로 합니다.

---

## 1. 이미지

| 구분 | 상태 | 교체 방법 |
|------|------|-----------|
| 메인 랜딩 10개 섹션 | SVG 플레이스홀더 | `web-client/src/data/site-images.ts`에서 해당 `id`의 `src`에 import 경로 지정 |
| 교육 페이지 활동 사진 4장 | 실제 이미지 (`image1~4`) | `ConceptPage.tsx`의 `activityCards` |
| 로고 | 실제 이미지 (`logo_flat.png`) | `DboaLogo.tsx` |
| 증서 5단계 | SVG 플레이스홀더 | `site-images.ts`의 `certificate.*` 항목 |
| 복지재단 상세 | SVG 플레이스홀더 | `site-images.ts`의 `foundation.detail` |

### 이미지 교체 예시

```typescript
// web-client/src/data/site-images.ts
import heroPhoto from '../assets/image/hero-photo.jpg';

'hero.cover': {
  alt: '세계불교도대회와 종단 연합 행사',
  src: heroPhoto,  // 이 줄을 추가하면 실제 이미지로 교체
  fallback: fallbackHero,
},
```

---

## 2. 공지사항 (`news-notices.ts`)

- **건수**: 34건 (번호 34→1)
- **생성 방식**: `SEED_TITLES` 10개 제목을 순환하며 날짜·조회수 자동 생성
- **글쓴이**: 모두 `관리자`
- **날짜**: 2026년 3~5월 범위
- **상세 본문**: `ConceptPage.tsx`의 `NewsPostBody` — 모든 글에 동일 본문 표시

### 시드 제목 (10개)

1. 연합회 사무국 휴무 안내
2. 회원단체 대표 연락처 일괄 확인 요청
3. 공동법회 일정 사전 공지
4. 봉사활동 신청 기간 안내
5. 총회 안건 배포 및 의견 수렴
6. 홈페이지 점검에 따른 일시 중단
7. 문화교류 행사 참가 신청
8. 자료 제출 양식 개정 안내
9. 사회공헌 캠페인 후원 안내
10. 국제교류 일정 조율 설문

---

## 3. 종무 행정 게시판 (`administration-posts.ts`)

- **건수**: 23건 (번호 23→1)
- **글쓴이**: 모두 `관리자`
- **날짜**: 2026년 4~5월
- **상세 본문**: `ConceptPage.tsx`의 `AdministrationPostBody` — 모든 글에 동일 본문 표시

---

## 4. 행사 일정 달력 (`ConceptPage.tsx`)

`NEWS_CALENDAR_EVENTS` — 2026년 5~6월 7일치 일정:

| 날짜 | 행사 |
|------|------|
| 5/4 | 정기 간담회 |
| 5/8 | 봉사의 날, 자원봉사 교육 |
| 5/15 | 문화교류 시연회 |
| 5/21 | 공동법회 리허설 |
| 5/25 | 이사회 |
| 6/2 | 청년 포럼(예정) |
| 6/10 | 회원단체 워크숍 |

---

## 5. 회원단체 (`ConceptPage.tsx`)

- **건수**: 30개 (`MEMBER_GROUPS`)
- **데이터**: 가상 단체명·대표자·주소 (일부는 실제 지역명 기반)
- **연락처**: 상세 모달에서 `사무국 대표번호로 문의` 고정
- **주요 활동**: 모든 단체에 동일 문구

---

## 6. 부설기관 — 복지재단 (`ConceptPage.tsx`)

| 항목 | 현재 값 | 비고 |
|------|---------|------|
| 법인명 | 사회복지법인 세계불교연맹복지재단 | |
| 설립허가 | 보건복지부 인가 (비영리 사회복지법인) | 실제 허가번호 확인 필요 |
| 소재지 | 서울특별시 종로구 연화길 108 | 실제 주소 확인 필요 |
| 법인등록번호 | 110121-0000000 | 실제 번호 확인 필요 |
| 고유번호 | 000-82-00000 | 실제 번호 확인 필요 |

### 후원단체 (4곳)

- 사단법인 한국불교조계종
- 사단법인 한국전통민족종교총연합회
- 사단법인 한국전통문화무교협회
- 종교세계신문사

---

## 7. 교육 및 수련 (`ConceptPage.tsx`)

| 데이터 | 건수 | 비고 |
|--------|------|------|
| `purposePillars` | 6개 | 설립 취지 |
| `purposeKeywordEntries` | 8개 | 핵심 사상 키워드 |
| `valueStreams` | 4개 | 핵심 가치 |
| `courses` | 8개 | 강좌명·개강일 (1년 과정) |
| `goals` | 6개 | 교육 목표 |
| `certificates` | 5단계 | 선법~종사 |
| `activityCards` | 4개 | 실제 이미지 + PDF 기반 소개 문구 |

---

## 8. 정적 카피 (`dboa.ts`)

사업계획서 기반 **실제 콘텐츠**로 분류:

- 조직 정보, 히어로, 섹션 카피, 타임라인, 핵심가치, 추진사업, 통계, 로드맵, 지부, 기관, 교육·수련 프로그램, 문의 행, 푸터

---

## 9. 서브페이지 메타 (`concept.ts`)

`CONCEPT_PAGE_CONTENT` — 각 서브페이지 kicker/title/description/cards/rows (API 연동 없음)

---

## 10. 관리자 콘솔 메뉴 (`#admin`)

| 메뉴 | 관리 대상 | 저장소 |
|------|-----------|--------|
| 공지사항 | 제목·본문·날짜·조회수 | CMS localStorage |
| 종무 행정 | 제목·본문·날짜·조회수 | CMS localStorage |
| 행사 일정 | 날짜·행사명 | CMS localStorage |
| 회원단체 | 지부·단체명·대표·주소·연락처 | CMS localStorage |
| 부설기관 | 복지재단 정보·후원단체 | CMS localStorage |
| 교육·수련 | 강좌·활동카드·목표·증서 안내 | CMS localStorage |
| 사이트 이미지 | 24개 슬롯 alt·이미지 URL | CMS localStorage |
| 사용자·민원·후원 | 서버 DB | Spring API |

## 11. 실제 데이터로 교체 시 우선순위

1. **이미지** — `site-images.ts`에 실제 사진 import
2. **공지·행정 게시판** — 백엔드 API 연동 또는 CMS 데이터
3. **회원단체 30건** — 실제 회원단체 명단
4. **복지재단 법인 정보** — 실제 허가번호·주소·등록번호
5. **행사 일정** — 실제 일정 데이터 연동
6. **게시글 상세 본문** — 글별 개별 본문 (현재 전체 동일)
