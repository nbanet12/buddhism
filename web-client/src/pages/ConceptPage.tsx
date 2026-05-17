import { useEffect, useMemo, useState } from 'react';
import { ScrollSection } from '../components/Primitives';
import { SiteFooter } from '../components/SiteFooter';
import { ADMINISTRATION_PAGE_SIZE, ADMINISTRATION_POSTS } from '../data/administration-posts';
import { CONCEPT_PAGE_CONTENT, type ConceptNavId, type ConceptPageContent, type ConceptPageId, type ConceptSubPageId } from '../data/concept';
import { NEWS_NOTICE_PAGE_SIZE, NEWS_NOTICES } from '../data/news-notices';
import { SCENES, SECTIONS } from '../data/scenes';
import type { TweakConfig } from '../types/site';
import trainingActivityImg1 from '../assets/image/image1.jpeg';
import trainingActivityImg2 from '../assets/image/image2.jpg';
import trainingActivityImg3 from '../assets/image/image3.jpg';
import trainingActivityImg4 from '../assets/image/image4.jpg';

interface ConceptPageProps {
  page: ConceptPageId;
  /** `#concept/administration/post/N` 일 때만 번호, 아니면 null */
  administrationPostNo: number | null;
  /** `#concept/news/post/N` 일 때만 번호, 아니면 null */
  newsPostNo: number | null;
  tweaks: TweakConfig;
  hintVisible: boolean;
  onNavigate: (page: ConceptNavId) => void;
}

export function ConceptPage({
  page,
  administrationPostNo,
  newsPostNo,
  tweaks,
  hintVisible,
  onNavigate,
}: ConceptPageProps) {
  const isMobile = typeof window !== 'undefined' && window.matchMedia?.('(max-width: 820px)')?.matches;
  return (
    <>
      {page === 'intro' ? (
        <>
          <main className="stage concept-stage">
            {SCENES.flatMap((Scene, index) => {
              const section = SECTIONS[index];
              const needsLongTrack =
                section.id === 'stackShow' || section.id === 'heritage' || section.id === 'pilgrimage';
              const longTrackMult =
                section.id === 'stackShow'
                  ? 3.45
                  : section.id === 'heritage' || section.id === 'pilgrimage'
                    ? isMobile
                      ? 3.6
                      : 2.9
                    : 1.8;
              const trackHeight = needsLongTrack
                ? Math.max(280, tweaks.trackHeight * longTrackMult)
                : tweaks.trackHeight;

              const lateFadeSection =
                section.id === 'stackShow' || section.id === 'heritage' || section.id === 'pilgrimage';
              const fadeTiming =
                section.id === 'heritage'
                  ? { sceneRecedeStart: 0.86 as const, sceneFadeStart: 0.97 as const }
                  : lateFadeSection
                    ? { sceneRecedeStart: 0.78 as const, sceneFadeStart: 0.9 as const }
                    : {};

              const sectionEl = (
                <ScrollSection
                  key={section.id}
                  index={index}
                  total={SECTIONS.length}
                  label={section.label}
                  num={section.num}
                  trackHeight={`${trackHeight}vh`}
                  scaleMin={tweaks.scaleMin}
                  blurMax={tweaks.blurMax}
                  {...fadeTiming}
                >
                  <Scene />
                </ScrollSection>
              );

              if (section.id !== 'stackShow') return [sectionEl];
              return [
                sectionEl,
                <div
                  key="concept-gap-after-stack"
                  aria-hidden
                  style={{
                    height: 'clamp(52vh, 58vw, 680px)',
                    minHeight: 420,
                    pointerEvents: 'none',
                  }}
                />,
              ];
            })}
            <div style={{ height: '20vh' }} />
          </main>

          {tweaks.showHint && hintVisible && (
            <div className="cursor-hint">
              <span>Scroll</span>
              <span className="line" />
              <span>{SECTIONS.length} sections</span>
            </div>
          )}
          <SiteFooter />
        </>
      ) : (
        <>
          <ConceptContentPage
            page={page as ConceptSubPageId}
            administrationPostNo={administrationPostNo}
            newsPostNo={newsPostNo}
            onNavigate={onNavigate}
          />
          <SiteFooter />
        </>
      )}
    </>
  );
}

const NEWS_CALENDAR_EVENTS: Record<string, string[]> = {
  '2026-5-4': ['정기 간담회'],
  '2026-5-8': ['봉사의 날', '자원봉사 교육'],
  '2026-5-15': ['문화교류 시연회'],
  '2026-5-21': ['공동법회 리허설'],
  '2026-5-25': ['이사회'],
  '2026-6-2': ['청년 포럼(예정)'],
  '2026-6-10': ['회원단체 워크숍'],
};

const NEWS_WEEK_LABELS = ['일', '월', '화', '수', '목', '금', '토'];

function newsCalendarEventKey(y: number, monthIndex: number, day: number) {
  return `${y}-${monthIndex + 1}-${day}`;
}

function NewsPostBody() {
  return (
    <div className="administration-post-body">
      <p className="administration-post-lead">
        본문은 공지 상세 화면 확인용 샘플입니다. 목록에서 어떤 글을 열어도 <strong>동일한 내용</strong>이 표시됩니다.
      </p>
      <h2>안내</h2>
      <p>
        연합회 공지는 사무국 운영·행정·행사와 관련된 중요 안내를 우선 게시합니다. 회원단체 및 일반 방문자에게 동일한
        정보가 동시에 전달되도록 날짜·제목·본문을 명확히 구분해 두었습니다.
      </p>
      <blockquote className="administration-post-quote">
        <p>긴급 공지는 상단 고정·별도 배너로 안내될 수 있습니다.</p>
      </blockquote>
      <ul className="administration-post-list">
        <li>첨부·신청 링크가 있는 경우 본문 하단에서 확인할 수 있습니다.</li>
        <li>문의는 사무국 대표번호 또는 이메일로 연락해 주세요.</li>
      </ul>
    </div>
  );
}

function NewsPostPage({
  postNo,
  meta,
  onNavigate,
}: {
  postNo: number;
  meta: ConceptPageContent;
  onNavigate: (page: ConceptNavId) => void;
}) {
  const post = NEWS_NOTICES.find((p) => p.no === postNo);

  if (!post) {
    return (
      <main className="concept-subpage administration-post-page">
        <p className="administration-post-missing">존재하지 않는 게시글입니다.</p>
        <button type="button" className="administration-back-btn" onClick={() => onNavigate('news')}>
          목록으로
        </button>
      </main>
    );
  }

  return (
    <main className="concept-subpage administration-post-page">
      <nav className="administration-post-breadcrumb" aria-label="이동 경로">
        <button type="button" className="administration-crumb-link" onClick={() => onNavigate('news')}>
          {meta.kicker}
        </button>
        <span className="administration-crumb-sep" aria-hidden="true">
          /
        </span>
        <span className="administration-crumb-current">공지</span>
      </nav>

      <article className="administration-post-article">
        <header className="administration-post-header">
          <span className="mono">notice {String(post.no).padStart(2, '0')}</span>
          <h1>{post.title}</h1>
          <dl className="administration-post-meta">
            <div>
              <dt>글쓴이</dt>
              <dd>{post.author}</dd>
            </div>
            <div>
              <dt>날짜</dt>
              <dd>{post.date}</dd>
            </div>
            <div>
              <dt>조회</dt>
              <dd>{post.views.toLocaleString('ko-KR')}</dd>
            </div>
          </dl>
        </header>
        <NewsPostBody />
        <footer className="administration-post-footer">
          <button type="button" className="administration-back-btn" onClick={() => onNavigate('news')}>
            목록으로
          </button>
        </footer>
      </article>
    </main>
  );
}

function EventCalendarMonth() {
  const [cursor, setCursor] = useState(() => new Date(2026, 4, 1));
  const y = cursor.getFullYear();
  const m0 = cursor.getMonth();
  const firstDow = new Date(y, m0, 1).getDay();
  const daysInMonth = new Date(y, m0 + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div className="news-calendar" aria-label="행사 일정 달력">
      <div className="news-calendar-toolbar">
        <button type="button" className="news-calendar-nav" onClick={() => setCursor(new Date(y, m0 - 1, 1))}>
          이전 달
        </button>
        <h2 className="news-calendar-title">
          {y}년 {m0 + 1}월
        </h2>
        <button type="button" className="news-calendar-nav" onClick={() => setCursor(new Date(y, m0 + 1, 1))}>
          다음 달
        </button>
      </div>
      <div className="news-calendar-weekdays">
        {NEWS_WEEK_LABELS.map((w) => (
          <div key={w} className="news-calendar-weekday">
            {w}
          </div>
        ))}
      </div>
      <div className="news-calendar-grid" role="grid">
        {cells.map((d, idx) => {
          if (d === null) {
            return <div key={`pad-${idx}`} className="news-calendar-cell news-calendar-cell--muted" />;
          }
          const key = newsCalendarEventKey(y, m0, d);
          const evs = NEWS_CALENDAR_EVENTS[key];
          return (
            <div key={key} className={`news-calendar-cell${evs ? ' news-calendar-cell--event' : ''}`}>
              <span className="news-calendar-daynum">{d}</span>
              {evs ? (
                <ul className="news-calendar-events">
                  {evs.map((label) => (
                    <li key={label}>{label}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function NewsPage({ meta }: { meta: ConceptPageContent }) {
  const [tab, setTab] = useState<'notices' | 'calendar'>('notices');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return NEWS_NOTICES;
    return NEWS_NOTICES.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.date.replace(/\./g, '').includes(q.replace(/\./g, '')) ||
        String(p.no).includes(q),
    );
  }, [query]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / NEWS_NOTICE_PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [query]);

  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * NEWS_NOTICE_PAGE_SIZE;
  const pageRows = filtered.slice(start, start + NEWS_NOTICE_PAGE_SIZE);
  const goPage = (next: number) => setPage(Math.min(Math.max(1, next), totalPages));

  return (
    <main className="concept-subpage news-page">
      <section className="concept-sub-hero">
        <span className="mono">{meta.kicker}</span>
        <h1>{meta.title}</h1>
        <p>{meta.description}</p>
      </section>

      <div className="institution-tabs news-tabs" role="tablist" aria-label="공지 및 일정">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'notices'}
          className={tab === 'notices' ? 'active' : ''}
          onClick={() => setTab('notices')}
        >
          공지사항
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'calendar'}
          className={tab === 'calendar' ? 'active' : ''}
          onClick={() => setTab('calendar')}
        >
          행사일정
        </button>
      </div>

      {tab === 'notices' ? (
        <section className="administration-board" aria-label="공지 목록">
          <div className="administration-toolbar">
            <p className="administration-total" role="status">
              총 <strong>{total}</strong>건의 공지
              {query.trim() ? ` · 검색 결과` : ''}
            </p>
            <div className="administration-search" role="search">
              <label htmlFor="news-notice-search" className="sr-only">
                제목·날짜·번호 검색
              </label>
              <input
                id="news-notice-search"
                type="search"
                placeholder="제목, 날짜, 번호로 검색"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoComplete="off"
              />
            </div>
          </div>

          <div className="administration-table-wrap">
            <table className="administration-table">
              <thead>
                <tr>
                  <th scope="col">번호</th>
                  <th scope="col">제목</th>
                  <th scope="col">글쓴이</th>
                  <th scope="col">날짜</th>
                  <th scope="col">조회</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="administration-table-empty">
                      검색 결과가 없습니다.
                    </td>
                  </tr>
                ) : (
                  pageRows.map((row) => (
                    <tr key={row.no}>
                      <td className="administration-table-no">{row.no}</td>
                      <td className="administration-table-title">
                        <button
                          type="button"
                          className="administration-title-btn"
                          onClick={() => {
                            window.location.hash = `concept/news/post/${row.no}`;
                          }}
                        >
                          {row.title}
                        </button>
                      </td>
                      <td>{row.author}</td>
                      <td className="administration-table-date">{row.date}</td>
                      <td className="administration-table-views">{row.views.toLocaleString('ko-KR')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <nav className="administration-pagination" aria-label="페이지 이동">
            <button type="button" className="administration-page-nav" disabled={safePage <= 1} onClick={() => goPage(safePage - 1)}>
              이전
            </button>
            <div className="administration-page-list">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  className={num === safePage ? 'active' : undefined}
                  aria-current={num === safePage ? 'page' : undefined}
                  onClick={() => goPage(num)}
                >
                  {num}
                </button>
              ))}
            </div>
            <button type="button" className="administration-page-nav" disabled={safePage >= totalPages} onClick={() => goPage(safePage + 1)}>
              다음
            </button>
          </nav>
        </section>
      ) : (
        <section className="news-calendar-section" aria-label="행사 일정">
          <EventCalendarMonth />
        </section>
      )}
    </main>
  );
}

function AdministrationPostBody() {
  return (
    <div className="administration-post-body">
      <p className="administration-post-lead">
        아래 본문은 상세 화면 확인용 샘플입니다. 목록에서 어떤 글을 열어도{' '}
        <strong>동일한 내용</strong>이 표시됩니다.
      </p>
      <h2>1. 개요</h2>
      <p>
        연합회 사무국에서는 회의록·공문·업무 안내 자료를 전자 게시판을 통해 배포합니다. 공지의 성격에 따라 열람 범위와
        보관 기간이 달라질 수 있으며, 중요 안내는 회원단체 담당자에게 별도 연락이 갈 수 있습니다.
      </p>
      <h2>2. 첨부 및 문의</h2>
      <p>
        첨부가 있는 경우 본문 하단 또는 별도 링크로 제공되며, 기한이 있는 서식은 마감일 전 제출을 권장합니다. 내용
        수정이 필요하면 사무국 종무 담당자에게 서면 또는 이메일로 요청해 주시기 바랍니다.
      </p>
      <blockquote className="administration-post-quote">
        <p>
          불교의 자비와 중도 정신을 바탕으로, 투명한 행정과 회원 종단 간 신뢰를 높이는 데 목적이 있습니다.
        </p>
      </blockquote>
      <ul className="administration-post-list">
        <li>게시 시각은 서버 기준이며, 긴급 공지는 상단 고정으로 표시될 수 있습니다.</li>
        <li>조회수는 동일 환경의 반복 조회가 일부 제외될 수 있습니다.</li>
        <li>인쇄가 필요하면 브라우저 인쇄 기능을 이용해 주세요.</li>
      </ul>
    </div>
  );
}

function AdministrationPostPage({
  postNo,
  meta,
  onNavigate,
}: {
  postNo: number;
  meta: ConceptPageContent;
  onNavigate: (page: ConceptNavId) => void;
}) {
  const post = ADMINISTRATION_POSTS.find((p) => p.no === postNo);

  if (!post) {
    return (
      <main className="concept-subpage administration-post-page">
        <p className="administration-post-missing">존재하지 않는 게시글입니다.</p>
        <button type="button" className="administration-back-btn" onClick={() => onNavigate('administration')}>
          목록으로
        </button>
      </main>
    );
  }

  return (
    <main className="concept-subpage administration-post-page">
      <nav className="administration-post-breadcrumb" aria-label="이동 경로">
        <button type="button" className="administration-crumb-link" onClick={() => onNavigate('administration')}>
          {meta.kicker}
        </button>
        <span className="administration-crumb-sep" aria-hidden="true">
          /
        </span>
        <span className="administration-crumb-current">게시글</span>
      </nav>

      <article className="administration-post-article">
        <header className="administration-post-header">
          <span className="mono">post {String(post.no).padStart(2, '0')}</span>
          <h1>{post.title}</h1>
          <dl className="administration-post-meta">
            <div>
              <dt>글쓴이</dt>
              <dd>{post.author}</dd>
            </div>
            <div>
              <dt>날짜</dt>
              <dd>{post.date}</dd>
            </div>
            <div>
              <dt>조회</dt>
              <dd>{post.views.toLocaleString('ko-KR')}</dd>
            </div>
          </dl>
        </header>
        <AdministrationPostBody />
        <footer className="administration-post-footer">
          <button type="button" className="administration-back-btn" onClick={() => onNavigate('administration')}>
            목록으로
          </button>
        </footer>
      </article>
    </main>
  );
}

function AdministrationPage({ meta }: { meta: ConceptPageContent }) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ADMINISTRATION_POSTS;
    return ADMINISTRATION_POSTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.date.replace(/\./g, '').includes(q.replace(/\./g, '')) ||
        String(p.no).includes(q),
    );
  }, [query]);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / ADMINISTRATION_PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [query]);

  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * ADMINISTRATION_PAGE_SIZE;
  const pageRows = filtered.slice(start, start + ADMINISTRATION_PAGE_SIZE);

  const goPage = (next: number) => setPage(Math.min(Math.max(1, next), totalPages));

  return (
    <main className="concept-subpage administration-page">
      <section className="concept-sub-hero">
        <span className="mono">{meta.kicker}</span>
        <h1>{meta.title}</h1>
        <p>{meta.description}</p>
      </section>

      <section className="administration-board" aria-label="행정 게시 목록">
        <div className="administration-toolbar">
          <p className="administration-total" role="status">
            총 <strong>{total}</strong>건의 게시물
            {query.trim() ? ` · 검색 결과` : ''}
          </p>
          <div className="administration-search" role="search">
            <label htmlFor="administration-search-input" className="sr-only">
              제목·날짜·번호 검색
            </label>
            <input
              id="administration-search-input"
              type="search"
              placeholder="제목, 날짜, 번호로 검색"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoComplete="off"
            />
          </div>
        </div>

        <div className="administration-table-wrap">
          <table className="administration-table">
            <thead>
              <tr>
                <th scope="col">번호</th>
                <th scope="col">제목</th>
                <th scope="col">글쓴이</th>
                <th scope="col">날짜</th>
                <th scope="col">조회수</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="administration-table-empty">
                    검색 결과가 없습니다.
                  </td>
                </tr>
              ) : (
                pageRows.map((row) => (
                  <tr key={row.no}>
                    <td className="administration-table-no">{row.no}</td>
                    <td className="administration-table-title">
                      <button
                        type="button"
                        className="administration-title-btn"
                        onClick={() => {
                          window.location.hash = `concept/administration/post/${row.no}`;
                        }}
                      >
                        {row.title}
                      </button>
                    </td>
                    <td>{row.author}</td>
                    <td className="administration-table-date">{row.date}</td>
                    <td className="administration-table-views">{row.views.toLocaleString('ko-KR')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <nav className="administration-pagination" aria-label="페이지 이동">
          <button type="button" className="administration-page-nav" disabled={safePage <= 1} onClick={() => goPage(safePage - 1)}>
            이전
          </button>
          <div className="administration-page-list">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                type="button"
                className={num === safePage ? 'active' : undefined}
                aria-current={num === safePage ? 'page' : undefined}
                onClick={() => goPage(num)}
              >
                {num}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="administration-page-nav"
            disabled={safePage >= totalPages}
            onClick={() => goPage(safePage + 1)}
          >
            다음
          </button>
        </nav>
      </section>
    </main>
  );
}

function ConceptContentPage({
  page,
  administrationPostNo,
  newsPostNo,
  onNavigate,
}: {
  page: ConceptSubPageId;
  administrationPostNo: number | null;
  newsPostNo: number | null;
  onNavigate: (page: ConceptNavId) => void;
}) {
  const meta = CONCEPT_PAGE_CONTENT[page];

  if (page === 'institutions') return <InstitutionsPage meta={meta} />;
  if (page === 'members') return <MembersPage meta={meta} />;
  if (page === 'training') return <TrainingPage meta={meta} />;
  if (page === 'administration' && administrationPostNo !== null) {
    return <AdministrationPostPage postNo={administrationPostNo} meta={meta} onNavigate={onNavigate} />;
  }
  if (page === 'administration') return <AdministrationPage meta={meta} />;
  if (page === 'news' && newsPostNo !== null) {
    return <NewsPostPage postNo={newsPostNo} meta={meta} onNavigate={onNavigate} />;
  }
  if (page === 'news') return <NewsPage meta={meta} />;
  if (page === 'civil') return <CivilPage meta={meta} />;

  return (
    <main className="concept-subpage">
      <section className="concept-sub-hero">
        <span className="mono">{meta.kicker}</span>
        <h1>{meta.title}</h1>
        <p>{meta.description}</p>
      </section>

      <section className="concept-sub-grid">
        {meta.cards.map((card, index) => (
          <article key={card.title}>
            <span className="mono">{String(index + 1).padStart(2, '0')}</span>
            <h2>{card.title}</h2>
            <p>{card.body}</p>
          </article>
        ))}
      </section>

      <section className="concept-list-panel">
        <div className="concept-list-head">
          <span className="mono">{meta.listLabel}</span>
          <span className="mono">관리 영역 샘플</span>
        </div>
        {meta.rows.map((row) => (
          <div className="concept-list-row" key={row.title}>
            <span>{row.title}</span>
            <span>{row.meta}</span>
            <button type="button">{meta.actionLabel}</button>
          </div>
        ))}
      </section>
    </main>
  );
}

function InstitutionsPage({ meta }: { meta: ConceptPageContent }) {
  const [activeTab, setActiveTab] = useState<'foundation' | 'sponsors'>('foundation');
  const foundationRows = [
    { label: '법인명', value: '사회복지법인 세계불교연맹복지재단' },
    { label: '설립허가', value: '보건복지부 더미 허가 제2026-001호' },
    { label: '소재지', value: '서울특별시 종로구 더미로 108, 복지재단 사무국' },
    { label: '설립목적', value: '불교의 자비 정신을 바탕으로 지역사회 복지, 취약계층 지원, 문화 나눔 사업을 수행합니다.' },
    { label: '법인등록번호', value: '110121-0000000' },
    { label: '고유번호', value: '000-82-00000' },
  ];
  const sponsors = [
    '사단법인 한국불교조계종',
    '사단법인 한국전통민족종교총연합회',
    '사단법인 한국전통문화무교협회',
    '종교세계신문사',
  ];

  return (
    <main className="concept-subpage institutions-page">
      <section className="concept-sub-hero">
        <span className="mono">{meta.kicker}</span>
        <h1>{meta.title}</h1>
        <p>{meta.description}</p>
      </section>

      <div className="institution-tabs" role="tablist" aria-label="부설기관 탭">
        <button type="button" role="tab" aria-selected={activeTab === 'foundation'} className={activeTab === 'foundation' ? 'active' : ''} onClick={() => setActiveTab('foundation')}>
          복지재단
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'sponsors'} className={activeTab === 'sponsors' ? 'active' : ''} onClick={() => setActiveTab('sponsors')}>
          후원단체
        </button>
      </div>

      {activeTab === 'foundation' ? (
        <section className="foundation-detail">
          <div className="foundation-copy">
            <span className="mono">welfare foundation</span>
            <h2>사회복지법인 세계불교연맹복지재단</h2>
            <p>
              세계불교연맹복지재단은 불교의 자비와 상생 정신을 현대적인 복지 사업으로 확장하기 위해 설립된 부설 복지 법인입니다.
              지역사회 돌봄, 취약계층 생활 지원, 문화 복지 프로그램, 긴급 구호 사업을 중심으로 종단과 시민사회를 연결하는 공공적 역할을 수행합니다.
            </p>
            <p>
              재단은 단순한 후원 창구를 넘어 사업 기획, 현장 운영, 참여 단체 협력, 결과 보고까지 이어지는 체계를 갖추고 있습니다.
              방문자는 이 페이지에서 법인의 기본 정보와 설립 취지, 운영 방향을 제품 상세페이지처럼 명확하게 확인할 수 있습니다.
            </p>
          </div>

          <div className="foundation-card">
            {foundationRows.map((row) => (
              <div key={row.label}>
                <span className="mono">{row.label}</span>
                <p>{row.value}</p>
              </div>
            ))}
          </div>

          <div className="foundation-wireframe">
            <span className="mono">detail content placeholder</span>
            <h3>상세 설명과 이미지를 넣는 영역</h3>
            <p>복지재단의 주요 사업 이미지, 활동 사진, 상세 소개 문구를 이 박스에 배치하면 됩니다.</p>
          </div>
        </section>
      ) : (
        <section className="sponsor-list">
          <div className="sponsor-list-head">
            <span className="mono">support organizations</span>
            <h2>후원단체 현황</h2>
            <p>연합회의 공동사업과 문화·복지 활동을 함께 지원하는 후원단체 목록입니다.</p>
          </div>
          <div className="sponsor-rows">
            {sponsors.map((sponsor, index) => (
              <article key={sponsor}>
                <span className="n">{String(index + 1).padStart(2, '0')}</span>
                <h3>{sponsor}</h3>
                <span className="mono">후원단체</span>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

interface MemberGroup {
  branch: string;
  name: string;
  representative: string;
  address: string;
}

const MEMBER_REGIONS = ['전체', '강원', '경기', '경남', '경북', '광주', '대구', '대전', '부산', '서울', '울산', '인천', '전남', '전북', '제주', '충남', '충북'] as const;

const MEMBER_GROUPS: MemberGroup[] = [
  { branch: '서울', name: '서울불교문화연합회', representative: '혜광', address: '서울특별시 종로구 더미로 12' },
  { branch: '서울', name: '대한전통불교회', representative: '무진', address: '서울특별시 중구 연합길 45' },
  { branch: '경기', name: '경기불교종단협의회', representative: '원각', address: '경기도 수원시 팔달구 더미로 88' },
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

function MembersPage({ meta }: { meta: ConceptPageContent }) {
  const [region, setRegion] = useState<(typeof MEMBER_REGIONS)[number]>('전체');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selectedMember, setSelectedMember] = useState<MemberGroup | null>(null);
  const pageSize = 15;
  const normalizedQuery = query.trim().toLowerCase();
  const filteredMembers = MEMBER_GROUPS.filter((member) => {
    const matchesRegion = region === '전체' || member.branch === region;
    const haystack = `${member.branch} ${member.name} ${member.representative} ${member.address}`.toLowerCase();
    return matchesRegion && (!normalizedQuery || haystack.includes(normalizedQuery));
  });
  const totalPages = Math.max(1, Math.ceil(filteredMembers.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedMembers = filteredMembers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const changeRegion = (nextRegion: (typeof MEMBER_REGIONS)[number]) => {
    setRegion(nextRegion);
    setPage(1);
  };

  const changeQuery = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  return (
    <main className="concept-subpage members-page">
      <section className="concept-sub-hero members-hero">
        <span className="mono">{meta.kicker}</span>
        <h1>{meta.title}</h1>
        <p>{meta.description}</p>
        <div className="members-total">
          <span className="mono">total organizations</span>
          <strong>{MEMBER_GROUPS.length}</strong>
          <span>개 단체</span>
        </div>
      </section>

      <section className="members-controls" aria-label="회원단체 검색 및 필터">
        <div className="members-region-tabs" role="tablist" aria-label="지역 선택">
          {MEMBER_REGIONS.map((item) => (
            <button key={item} type="button" className={item === region ? 'active' : ''} onClick={() => changeRegion(item)}>
              {item}
            </button>
          ))}
        </div>
        <label className="members-search">
          <span className="mono">search</span>
          <input type="search" value={query} placeholder="단체명, 대표자, 주소 검색" onChange={(event) => changeQuery(event.target.value)} />
        </label>
      </section>

      <section className="members-table" aria-label="회원단체 목록">
        <div className="members-table-head">
          <span>순번</span>
          <span>지부</span>
          <span>단체명</span>
          <span>대표자 성명</span>
          <span>주소</span>
        </div>
        {pagedMembers.length > 0 ? (
          pagedMembers.map((member, index) => (
            <article
              key={`${member.branch}-${member.name}`}
              className="members-table-row"
              role="button"
              tabIndex={0}
              onClick={() => setSelectedMember(member)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setSelectedMember(member);
                }
              }}
            >
              <span>{String((currentPage - 1) * pageSize + index + 1).padStart(2, '0')}</span>
              <span>{member.branch}</span>
              <strong>{member.name}</strong>
              <span>{member.representative}</span>
              <span>{member.address}</span>
            </article>
          ))
        ) : (
          <div className="members-empty">검색 결과가 없습니다.</div>
        )}
      </section>

      <nav className="members-pagination" aria-label="회원단체 페이지네이션">
        <button type="button" disabled={currentPage === 1} onClick={() => setPage((prev) => Math.max(1, prev - 1))}>
          이전
        </button>
        <span className="mono">{String(currentPage).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}</span>
        <button type="button" disabled={currentPage === totalPages} onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}>
          다음
        </button>
      </nav>

      {selectedMember && (
        <MemberDetailModal member={selectedMember} onClose={() => setSelectedMember(null)} />
      )}
    </main>
  );
}

function MemberDetailModal({ member, onClose }: { member: MemberGroup; onClose: () => void }) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const detailRows = [
    { label: '지부', value: member.branch },
    { label: '단체명', value: member.name },
    { label: '대표자 성명', value: member.representative },
    { label: '주소', value: member.address },
    { label: '연락처', value: '02-0000-0000' },
    { label: '주요 활동', value: '지역 불교문화 교류, 공동 행사 참여, 사회공헌 협력 사업' },
  ];

  return (
    <div className="member-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="member-modal" role="dialog" aria-modal="true" aria-labelledby="member-modal-title" onMouseDown={(event) => event.stopPropagation()}>
        <button type="button" className="member-modal-close" onClick={onClose} aria-label="회원단체 상세 닫기">
          닫기
        </button>
        <div className="member-modal-hero">
          <span className="mono">{member.branch} branch</span>
          <h2 id="member-modal-title">{member.name}</h2>
          <p>회원단체의 기본 정보와 활동 개요를 확인하는 상세 모달입니다. 실제 구축 시에는 단체 소개, 연혁, 담당자, 관련 문서 등을 확장해 넣을 수 있습니다.</p>
        </div>
        <div className="member-modal-grid">
          {detailRows.map((row) => (
            <div key={row.label}>
              <span className="mono">{row.label}</span>
              <p>{row.value}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function TrainingPage({ meta }: { meta: ConceptPageContent }) {
  const valueStreams = [
    {
      title: '체계적 불교교육',
      body:
        '강좌는 반야·정토·화엄 등 사상사를 따라가며, 경전 읽기와 강의·토론을 병행합니다. 용어와 맥락을 차근차근 짚어 두면, 이후 수행·문화·사회 실천 모듈로 넘어갈 때 같은 맥락 위에서 대화할 수 있습니다. ‘이해했다’에서 멈추지 않고 노트와 질문을 남기도록 과제를 설계합니다.',
    },
    {
      title: '수행과 체험',
      body:
        '좌선·염불·예불 의식 등 몸으로 익히는 시간을 강좌 안에 고정 배치합니다. 사찰·박물관·공예 체험 등 현장 일정은 교리와 연결되는 이야기로 안내하여, 체험이 단발 이벤트가 아니라 수행의 연장선이 되도록 합니다. 안전·접근성·종파별 예법 차이를 사전에 안내합니다.',
    },
    {
      title: '문화 계승',
      body:
        '한글 편지·다도·연등·음악 등 전통문화를 ‘전승’과 ‘창작’의 두 축으로 나누어 다룹니다. 보존이란 고정이 아니라, 다음 세대가 자신의 언어로 번역해 갈 수 있다는 점을 강조합니다. 연합회가 보유한 자료·협력 도량과 연계해, 지역별 문화 지도를 함께 그려 보는 활동을 넣을 수 있습니다.',
    },
    {
      title: '사회적 실천',
      body:
        '자비와 봉사는 개인의 착함을 넘어 제도와 공동체의 약속으로 이어질 때 힘을 받습니다. 봉사 매칭, 기부·나눔의 투명성, 평화·생태·인권 이슈에 대한 불교적 관점 정리 등을 사례 중심으로 다룹니다. 수료 후에도 동문 네트워크와 연합회 사업 정보로 실천이 끊기지 않도록 안내 경로를 남겨 둡니다.',
    },
  ];
  const purposePillars = [
    {
      title: '선지식 양성',
      body: '각 분야의 권위 있는 석학과 전문가를 초빙하여 불교 사상과 교리를 체계적으로 배우고, 수행과 현장 체험을 통해 바른 안목을 갖춘 인재를 길러냅니다.',
    },
    {
      title: '지혜와 자비의 실현',
      body: '석가세존의 가르침과 불교 경전을 바탕으로 학문과 실천을 병행하며, 민족과 인류사회, 자연까지 아우르는 지혜와 자비의 가치를 구현합니다.',
    },
    {
      title: '정토세계 구현',
      body: '염불삼매와 육바라밀의 실천을 사회에 회향하고, 보살행을 통해 상구보리 하화중생의 정신을 오늘의 삶 속에서 실천합니다.',
    },
    {
      title: '전통문화 계승',
      body: '불교 전통문화와 예술을 보존하고 현대적으로 교육하여 한국불교의 정신문화가 다음 세대와 세계로 이어질 수 있도록 합니다.',
    },
    {
      title: '사회 통합과 평화',
      body: '세대, 지역, 계층 간 갈등을 완화하고 인종, 성별, 언어, 종교의 차별 없는 인권 존중을 바탕으로 국민 대통합과 세계 평화에 기여합니다.',
    },
    {
      title: '글로벌 문화 교류',
      body: '국제 불교 국가들과 협력하고 문화 교류, 자선사업, 세계 불교문화 연구를 통해 한국불교의 공공성과 문화적 다양성을 확장합니다.',
    },
  ];
  const purposeKeywordEntries: Array<{ title: string; detail: string }> = [
    {
      title: '일심사상',
      detail:
        '분주한 일상과 수행을 한마음으로 묶어 살피며, 경전·예불·봉사를 따로 놓지 않고 하나의 삶으로 이어지도록 교육합니다. 개인의 발심이 공동체의 실천으로 회향되도록 돕습니다.',
    },
    {
      title: '무애사상',
      detail:
        '고정된 관념과 편견에서 벗어나 상대를 있는 그대로 바라보는 태도를 기릅니다. 갈등 상황에서도 중도와 공허의 지혜로 균형을 찾는 대화와 협력을 연습합니다.',
    },
    {
      title: '화쟁사상',
      detail:
        '종단·세대·의견의 차이를 숨기지 않고 드러낸 뒤, 그 안에서 공감과 합의를 찾는 화합의 기술을 배웁니다. 연합회 교육이 지향하는 ‘함께 가는 길’의 철학적 토대입니다.',
    },
    {
      title: '자비 실천',
      detail:
        '말로만 그치지 않는 자비—방문·나눔·봉사·재난 구호 등 몸으로 하는 실천을 과정에 포함합니다. 작은 실천이 지역 공동체와 연결되도록 현장 중심 과제를 설계합니다.',
    },
    {
      title: '기부문화 확산',
      detail:
        '물질적 기부뿐 아니라 시간·재능·지식을 나누는 문화를 확산합니다. 투명한 회계와 보고, 참여자 피드백을 통해 신뢰를 쌓는 ‘나눔의 리터러시’도 함께 다룹니다.',
    },
    {
      title: '다문화 포용',
      detail:
        '언어·문화·신념이 다른 이웃을 배제하지 않고, 예법과 의례 속에서 서로를 존중하는 법을 익힙니다. 국제 교류·연수·포럼과 연계한 체험형 모듈을 마련합니다.',
    },
    {
      title: '도덕성 회복',
      detail:
        '공경·겸손·책임·약속 이행 등 공동체 생활의 기본 덕목을 되새깁니다. 리더십 교육과 자기 점검 도구를 통해 일상과 직장·가정에서의 실천을 구체화합니다.',
    },
    {
      title: '창의적 문화국가',
      detail:
        '전통을 지키되 닫히지 않고, 예술·출판·디지털 매체 등 다양한 형식으로 불교 문화를 재해석·재생산합니다. 다음 세대가 주도할 문화 실험을 격려합니다.',
    },
  ];
  const activityCards = [
    {
      title: '국제문화교류 행사',
      image: trainingActivityImg1,
      excerpt:
        '다양한 국가의 전통과 현대 문화가 만나는 교류의 장입니다. 전시·토크·체험 부스로 구성된 더미 일정으로, 실제 행사 소개 문구가 들어갈 자리입니다.',
    },
    {
      title: '전통문화 체험 실습 교육',
      image: trainingActivityImg2,
      excerpt:
        '의복·차례·서예 등 손으로 익히는 과정을 담은 더미 설명입니다. 참가 대상·기간·신청 방법은 추후 확정 텍스트로 교체할 수 있습니다.',
    },
    {
      title: '불교교육 강좌 운영',
      image: trainingActivityImg3,
      excerpt:
        '경전 읽기와 수행 안내를 아우르는 강좌 더미 소개입니다. 강사진·교재·수업 형태에 대한 구체 문장은 편집 시 삽입하면 됩니다.',
    },
    {
      title: '국제법계고시 및 의식 행사',
      image: trainingActivityImg4,
      excerpt:
        '의식의 의미와 절차를 함께 살피는 행사용 더미 카피입니다. 일정·장소·참여 안내는 실제 공지에 맞게 수정하세요.',
    },
  ];
  const courses = [
    { title: '불교학문학과', date: '1월 8일 개강', period: '1년 과정' },
    { title: '불교미술학과', date: '1월 8일 개강', period: '1년 과정' },
    { title: '불교학개론', date: '2월 8일 개강', period: '1년 과정' },
    { title: '한국불교사', date: '2월 8일 개강', period: '1년 과정' },
    { title: '반야사상', date: '3월 2일 개강', period: '1년 과정' },
    { title: '정토사상', date: '3월 2일 개강', period: '1년 과정' },
    { title: '화엄사상', date: '3월 2일 개강', period: '1년 과정' },
    { title: '한국의 전통문화', date: '3월 2일 개강', period: '1년 과정' },
  ];
  const goals = ['선지식 양성', '불교 교리 이해', '전통문화 계승', '사회 화합 실천', '국제 교류 확대', '자비와 봉사 실현'];
  const certificates = ['선법', '중법', '대법', '승법', '종사'];

  return (
    <main className="concept-subpage training-page">
      <section className="training-hero">
        <div className="training-hero-copy">
          <span className="mono">{meta.kicker}</span>
          <h1>배움으로 이어지는 수행과 지혜</h1>
          <p>
            불교문화 교육, 명상, 법사 양성, 청년 프로그램과 템플스테이·집중 수련을 통해 현대인을 위한
            불교문화 교육을 제공합니다. 몸과 마음을 비우고 본래의 나를 마주하는 시간을 안내합니다.
          </p>
        </div>
      </section>

      <section className="training-purpose-main">
        <div className="training-purpose-lead">
          <span className="mono">purpose statement</span>
          <h2>학문으로 배우고, 수행으로 익히며, 사회 속에서 회향합니다.</h2>
          <p>
            본 교육 과정은 경전과 교리 교육에 머무르지 않고, 현장 수행과 전통문화 체험, 국제 교류와
            사회봉사까지 연결되는 통합 교육을 지향합니다. 교육을 통해 개인의 깨달음이 공동체의 화합,
            약자 보호, 평화 증진, 문화예술 발전으로 이어지도록 하는 것이 핵심 취지입니다.
          </p>
        </div>
        <div className="training-purpose-stat">
          <span className="mono">education vision</span>
          <strong>11</strong>
          <p>교육 및 설립 취지의 핵심 방향</p>
        </div>
      </section>

      <section className="training-purpose-grid" aria-label="교육 목표와 설립 취지">
        {purposePillars.map((pillar, index) => (
          <article key={pillar.title}>
            <span className="mono">{String(index + 1).padStart(2, '0')}</span>
            <h3>{pillar.title}</h3>
            <p>{pillar.body}</p>
          </article>
        ))}
      </section>

      <section className="training-courses">
        <div className="training-section-head">
          <span className="mono">course information</span>
          <h2>교육강좌 안내</h2>
          <p>장소: 본회 교육도량 사교교원 대법당</p>
        </div>
        <div className="training-course-grid">
          {courses.map((course) => (
            <article key={course.title}>
              <h3>{course.title}</h3>
              <span>{course.date}</span>
              <span>{course.period}</span>
            </article>
          ))}
        </div>
        <div className="training-course-goals" aria-label="교육 목표">
          <span className="mono">education goals</span>
          <h3 className="training-course-goals-heading">교육 목표</h3>
          <div className="training-goal-list training-goal-list--compact">
            {goals.map((goal) => (
              <span key={goal}>{goal}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="training-purpose-keywords" aria-label="핵심 사상과 실천 키워드">
        <header className="training-purpose-keywords-head">
          <span className="mono">core values</span>
          <h2>교육이 지향하는 불교적 가치</h2>
          <p className="training-purpose-keywords-lead">
            아래 여덟 가지는 강좌와 수련 과정 전반에 스며드는 가치 지향입니다. 각 항목을 펼쳐 읽듯이, 제목과 짧은 설명으로 방향을 구체화했습니다.
          </p>
        </header>
        <div className="training-purpose-keyword-grid">
          {purposeKeywordEntries.map((item) => (
            <article key={item.title} className="training-purpose-keyword-card">
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="training-values training-values-prose" aria-label="핵심 가치">
        <header className="training-values-head">
          <span className="mono">four directions</span>
          <h2>핵심 가치</h2>
          <p className="training-values-lead">
            교육 강좌가 한 번에 이루고자 하는 네 방향을, 긴 카드 대신 읽기 흐름으로 풀었습니다. 좌·우를 번갈아 배치해 시선이 자연스럽게 아래로 이어지도록 했습니다.
          </p>
        </header>
        <div className="training-value-streams">
          {valueStreams.map((item, index) => (
            <div
              key={item.title}
              className={`training-value-stream ${index % 2 === 0 ? 'training-value-stream--start' : 'training-value-stream--end'}`}
            >
              <div className="training-value-stream-inner">
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="training-activities">
        <div className="training-section-head">
          <span className="mono">activities</span>
          <h2>주요 교육 및 문화 활동</h2>
          <p>연합회 교육·문화 활동 현장을 담은 이미지입니다.</p>
        </div>
        <div className="training-activity-grid">
          {activityCards.map((card) => (
            <article key={card.title} className="training-activity-card">
              <div className="training-activity-media" tabIndex={0}>
                <img src={card.image} alt="" loading="lazy" decoding="async" />
                <div className="training-activity-media__caption" aria-hidden="true">
                  <p>{card.excerpt}</p>
                </div>
              </div>
              <p className="training-activity-card__sr">{card.excerpt}</p>
              <h3 className="training-activity-card__title">{card.title}</h3>
            </article>
          ))}
        </div>
      </section>

      <section className="training-certificates">
        <div className="training-section-head">
          <span className="mono">certificate process</span>
          <h2>수료 및 법계 과정</h2>
          <p>하단 증서 이미지를 활용하는 영역입니다. 현재는 증서 이미지가 들어갈 카드형 상자로 배치했습니다.</p>
        </div>
        <div className="training-certificate-track">
          {certificates.map((certificate) => (
            <article key={certificate}>
              <div className="training-image-box certificate">
                <span className="mono">certificate image</span>
                <strong>{certificate}</strong>
                <p>증서 이미지를 넣어야 합니다</p>
              </div>
            </article>
          ))}
        </div>
      </section>

    </main>
  );
}

function CivilPage({ meta }: { meta: ConceptPageContent }) {
  return (
    <main className="concept-subpage">
      <section className="concept-sub-hero">
        <span className="mono">{meta.kicker}</span>
        <h1>{meta.title}</h1>
        <p>{meta.description}</p>
      </section>

      <form className="civil-form">
        <label>
          민원 유형
          <select defaultValue="일반 문의">
            <option>일반 문의</option>
            <option>행정 민원</option>
            <option>회원단체 문의</option>
            <option>교육 및 수련 문의</option>
          </select>
        </label>
        <label>
          성명
          <input type="text" placeholder="홍길동" />
        </label>
        <label>
          연락처
          <input type="tel" placeholder="010-0000-0000" />
        </label>
        <label>
          이메일
          <input type="email" placeholder="name@example.com" />
        </label>
        <label className="wide">
          민원 내용
          <textarea placeholder="문의하실 내용을 입력해주세요." />
        </label>
        <button type="button">민원 접수하기</button>
      </form>
    </main>
  );
}
