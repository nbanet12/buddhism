import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ScrollSection, SimpleScrollSection } from '../components/Primitives';
import { ScrollLayoutProvider } from '../context/ScrollLayoutContext';
import { useIsMobileLayout } from '../hooks/useIsMobileLayout';
import { SiteFooter } from '../components/SiteFooter';
import { ADMINISTRATION_PAGE_SIZE } from '../data/administration-posts';
import {
  useAdministrationPost,
  useAdministrationPosts,
  useFoundation,
  useMemberGroups,
  useNewsPost,
  useNewsPosts,
  useSponsors,
  useTraining,
} from '../cms/hooks';
import type { MemberGroup } from '../cms/types';
import { CONCEPT_PAGE_CONTENT, type ConceptNavId, type ConceptPageContent, type ConceptPageId, type ConceptSubPageId } from '../data/concept';
import { trainingActivitySiteImageId, type SiteImageId } from '../data/site-images';
import type { TrainingActivityCard } from '../cms/types';
import { pathForNav } from '../lib/routes';
import { DBOA_PRESS_SOURCE_IDXNO } from '../data/leadership';
import { isAffiliateGroup, leadershipTabLabel, type LeadershipGroupRow } from '../lib/leadership-api';
import { useLeadership } from '../hooks/useLeadership';
import { applyPageSeo } from '../hooks/usePageSeo';
import { useFormUserDefaults } from '../hooks/useFormUserDefaults';
import { seoForPathname } from '../lib/seo';
import { NEWS_NOTICE_PAGE_SIZE } from '../data/news-notices';
import { useScrapedNewsArticle, useScrapedNewsList } from '../hooks/useScrapedNews';
import { postJson } from '../lib/auth';
import { findDisplayNoBySourceIdxno, formatPressDate, sanitizePressBodyHtml } from '../lib/scraped-news';
import { parsePressListPage, pressListSuffix } from '../lib/press-list-url';
import { SCENES, SECTIONS } from '../data/scenes';
import type { TweakConfig } from '../types/site';
import { ImageSlot } from '../components/ImageSlot';
import { SubpageHero } from '../components/SubpageHero';
import { AdministrationPagination } from '../components/AdministrationPagination';
import { PressArticleAside } from '../components/PressArticleAside';
import { PressArticleBody } from '../components/PressArticleBody';
import { TrainingCourseInquiryModal } from '../components/TrainingCourseInquiryModal';

interface ConceptPageProps {
  page: ConceptPageId;
  /** `/administration/post/N` 일 때만 번호, 아니면 null */
  administrationPostNo: number | null;
  /** `/news/post/N` 일 때만 번호, 아니면 null */
  newsPostNo: number | null;
  /** `/press/article/N` 일 때만 번호, 아니면 null */
  pressArticleNo: number | null;
  tweaks: TweakConfig;
  hintVisible: boolean;
  onNavigate: (page: ConceptNavId) => void;
}

export function ConceptPage({
  page,
  administrationPostNo,
  newsPostNo,
  pressArticleNo,
  tweaks,
  hintVisible,
  onNavigate,
}: ConceptPageProps) {
  const isMobileLayout = useIsMobileLayout();

  return (
    <>
      {page === 'intro' ? (
        <ScrollLayoutProvider mode={isMobileLayout ? 'simple' : 'interactive'}>
          <main className={`stage concept-stage${isMobileLayout ? ' stage--simple-scroll' : ''}`}>
            {SCENES.flatMap((Scene, index) => {
              const section = SECTIONS[index];

              if (isMobileLayout) {
                return [
                  <SimpleScrollSection key={section.id} index={index} label={section.label} num={section.num}>
                    <Scene />
                  </SimpleScrollSection>,
                ];
              }

              const needsLongTrack =
                section.id === 'stackShow' || section.id === 'heritage' || section.id === 'pilgrimage';
              const longTrackMult =
                section.id === 'stackShow'
                  ? 3.45
                  : section.id === 'heritage' || section.id === 'pilgrimage'
                    ? 2.9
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
            {!isMobileLayout ? <div style={{ height: '20vh' }} /> : null}
          </main>

          {tweaks.showHint && hintVisible && !isMobileLayout ? (
            <div className="cursor-hint">
              <span>Scroll</span>
              <span className="line" />
              <span>{SECTIONS.length} sections</span>
            </div>
          ) : null}
          <SiteFooter />
        </ScrollLayoutProvider>
      ) : (
        <>
          <ConceptContentPage
            page={page as ConceptSubPageId}
            administrationPostNo={administrationPostNo}
            newsPostNo={newsPostNo}
            pressArticleNo={pressArticleNo}
            onNavigate={onNavigate}
          />
          <SiteFooter />
        </>
      )}
    </>
  );
}

function PostBody({ body }: { body: string }) {
  const blocks = body.split('\n\n').filter(Boolean);
  return (
    <div className="administration-post-body">
      {blocks.map((block, i) => (
        <p key={i}>{block}</p>
      ))}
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
  const post = useNewsPost(postNo);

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
        <PostBody body={post.body} />
        <footer className="administration-post-footer">
          <button type="button" className="administration-back-btn" onClick={() => onNavigate('news')}>
            목록으로
          </button>
        </footer>
      </article>
    </main>
  );
}

function NewsPage({ meta }: { meta: ConceptPageContent }) {
  const navigate = useNavigate();
  const newsNotices = useNewsPosts();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return newsNotices;
    return newsNotices.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.date.replace(/\./g, '').includes(q.replace(/\./g, '')) ||
        String(p.no).includes(q),
    );
  }, [query, newsNotices]);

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
      <SubpageHero>
        <h1>{meta.title}</h1>
        <p>{meta.description}</p>
      </SubpageHero>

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
                          onClick={() => navigate(`/news/post/${row.no}`)}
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

          <AdministrationPagination current={safePage} total={totalPages} onPage={goPage} />
      </section>
    </main>
  );
}

function PressPage({ meta }: { meta: ConceptPageContent }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parsePressListPage(searchParams.get('page'));
  const query = searchParams.get('search') ?? searchParams.get('q') ?? '';
  const [draftQuery, setDraftQuery] = useState(query);
  const { data, loading, error } = useScrapedNewsList(page, query);

  const totalPages = Math.max(1, Math.ceil(data.total / data.size));

  useEffect(() => {
    setDraftQuery(query);
  }, [query]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = draftQuery.trim();
      if (trimmed === query.trim()) return;
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (trimmed) next.set('search', trimmed);
          else {
            next.delete('search');
            next.delete('q');
          }
          next.delete('page');
          return next;
        },
        { replace: true },
      );
    }, 320);
    return () => window.clearTimeout(timer);
  }, [draftQuery, query, setSearchParams]);

  const safePage = Math.min(Math.max(1, page), totalPages);
  const listSuffix = pressListSuffix(safePage, query);

  const goPage = (next: number) => {
    const target = Math.min(Math.max(1, next), totalPages);
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        if (target <= 1) params.delete('page');
        else params.set('page', String(target));
        return params;
      },
      { replace: true },
    );
  };

  useEffect(() => {
    if (!loading && page > totalPages && totalPages > 0) {
      goPage(totalPages);
    }
  }, [loading, page, totalPages]);

  return (
    <main className="concept-subpage press-page">
      <SubpageHero>
        <h1>{meta.title}</h1>
        <p>{meta.description}</p>
      </SubpageHero>

      <section className="administration-board" aria-label="뉴스 목록">
        <div className="administration-toolbar">
          <p className="administration-total" role="status">
            총 <strong>{data.total.toLocaleString('ko-KR')}</strong>건의 보도
            {query.trim() ? ' · 검색 결과' : ''}
          </p>
          <div className="administration-search" role="search">
            <label htmlFor="press-search" className="sr-only">
              제목·요약 검색
            </label>
            <input
              id="press-search"
              type="search"
              placeholder="제목, 요약으로 검색"
              value={draftQuery}
              onChange={(e) => setDraftQuery(e.target.value)}
              autoComplete="off"
            />
          </div>
        </div>

        <div className="administration-table-wrap">
          <table className="administration-table press-table">
            <thead>
              <tr>
                <th scope="col">번호</th>
                <th scope="col">제목</th>
                <th scope="col">날짜</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={3} className="administration-table-empty">
                    기사를 불러오는 중…
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={3} className="administration-table-empty">
                    {error}
                  </td>
                </tr>
              ) : data.items.length === 0 ? (
                <tr>
                  <td colSpan={3} className="administration-table-empty">
                    {query.trim() ? '검색 결과가 없습니다.' : '등록된 보도가 없습니다.'}
                  </td>
                </tr>
              ) : (
                data.items.map((row) => (
                  <tr key={row.id}>
                    <td className="administration-table-no">{row.displayNo}</td>
                    <td className="administration-table-title">
                      <button
                        type="button"
                        className="administration-title-btn"
                        onClick={() =>
                          navigate(`/press/article/${row.displayNo}`, {
                            state: { pressList: listSuffix },
                          })
                        }
                      >
                        {row.title}
                      </button>
                      {row.subheading ? <span className="press-subheading">{row.subheading}</span> : null}
                    </td>
                    <td className="administration-table-date">{formatPressDate(row.publishedAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && !error && data.total > 0 ? (
          <AdministrationPagination
            current={safePage}
            total={totalPages}
            onPage={goPage}
            className="administration-pagination press-pagination"
          />
        ) : null}
      </section>
    </main>
  );
}

function PressArticlePage({
  articleNo,
  meta,
}: {
  articleNo: number;
  meta: ConceptPageContent;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const pressList = (location.state as { pressList?: string } | null)?.pressList ?? '';
  const goList = () => navigate(pressList ? `/press${pressList}` : '/press');
  const { article, loading, missing } = useScrapedNewsArticle(articleNo);
  const bodyHtml = useMemo(
    () => (article?.bodyHtml ? sanitizePressBodyHtml(article.bodyHtml) : ''),
    [article?.bodyHtml],
  );

  if (loading) {
    return (
      <main className="concept-subpage administration-post-page">
        <p className="administration-post-missing">기사를 불러오는 중…</p>
      </main>
    );
  }

  if (missing || !article) {
    return (
      <main className="concept-subpage administration-post-page">
        <p className="administration-post-missing">존재하지 않는 기사입니다.</p>
        <button type="button" className="administration-back-btn" onClick={goList}>
          목록으로
        </button>
      </main>
    );
  }

  return (
    <main className="concept-subpage administration-post-page press-article-page">
      <div className="press-article-shell">
        <nav className="administration-post-breadcrumb" aria-label="이동 경로">
          <button type="button" className="administration-crumb-link" onClick={goList}>
            {meta.kicker}
          </button>
          <span className="administration-crumb-sep" aria-hidden="true">
            /
          </span>
          <span className="administration-crumb-current">기사</span>
        </nav>

        <div className="press-article-layout">
        <article className="press-article-main administration-post-article">
          <header className="administration-post-header">
            <h1>{article.title}</h1>
            {article.subheading ? <p className="press-article-subheading">{article.subheading}</p> : null}
            <dl className="administration-post-meta press-article-meta">
              <div>
                <dt>게재일</dt>
                <dd>{formatPressDate(article.publishedAt)}</dd>
              </div>
            </dl>
          </header>

          {bodyHtml ? (
            <PressArticleBody html={bodyHtml} />
          ) : (
            <PostBody body={article.bodyText || article.description || ''} />
          )}

          <footer className="administration-post-footer">
            <button type="button" className="administration-back-btn" onClick={goList}>
              목록으로
            </button>
          </footer>
        </article>

        <PressArticleAside currentDisplayNo={articleNo} pressList={pressList} />
        </div>
      </div>
    </main>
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
  const post = useAdministrationPost(postNo);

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
        <PostBody body={post.body} />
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
  const navigate = useNavigate();
  const administrationPosts = useAdministrationPosts();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return administrationPosts;
    return administrationPosts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.date.replace(/\./g, '').includes(q.replace(/\./g, '')) ||
        String(p.no).includes(q),
    );
  }, [query, administrationPosts]);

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
      <SubpageHero>
        <h1>{meta.title}</h1>
        <p>{meta.description}</p>
      </SubpageHero>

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
                        onClick={() => navigate(`/administration/post/${row.no}`)}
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

        <AdministrationPagination current={safePage} total={totalPages} onPage={goPage} />
      </section>
    </main>
  );
}

function ConceptContentPage({
  page,
  administrationPostNo,
  newsPostNo,
  pressArticleNo,
  onNavigate,
}: {
  page: ConceptSubPageId;
  administrationPostNo: number | null;
  newsPostNo: number | null;
  pressArticleNo: number | null;
  onNavigate: (page: ConceptNavId) => void;
}) {
  const meta = CONCEPT_PAGE_CONTENT[page];

  if (page === 'institutions') return <InstitutionsPage meta={meta} />;
  if (page === 'members') return <MembersPage meta={meta} />;
  if (page === 'training') return <TrainingPage meta={meta} />;
  if (page === 'press' && pressArticleNo !== null) {
    return <PressArticlePage articleNo={pressArticleNo} meta={meta} />;
  }
  if (page === 'press') return <PressPage meta={meta} />;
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
        <h1>{meta.title}</h1>
        <p>{meta.description}</p>
      </section>

      <section className="concept-sub-grid">
        {meta.cards.map((card) => (
          <article key={card.title}>
            <h2>{card.title}</h2>
            <p>{card.body}</p>
          </article>
        ))}
      </section>

      <section className="concept-list-panel">
        <div className="concept-list-head">
          <h2>{meta.listLabel}</h2>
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
  const foundation = useFoundation();
  const sponsors = useSponsors();
  const [activeTab, setActiveTab] = useState<'foundation' | 'sponsors'>('foundation');

  return (
    <main className="concept-subpage institutions-page">
      <section className="concept-sub-hero">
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
            <h2>사회복지법인 세계불교연맹복지재단</h2>
            {foundation.introParagraphs.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>

          <div className="foundation-card">
            {foundation.fields.map((row) => (
              <div key={row.label}>
                <span className="foundation-field-label">{row.label}</span>
                <p>{row.value}</p>
              </div>
            ))}
          </div>

          <div className="foundation-visual">
            <ImageSlot id="foundation.detail" className="foundation-visual__image" />
            <div className="foundation-visual__copy">
              <h3>{foundation.programTitle}</h3>
              <p>{foundation.programBody}</p>
            </div>
          </div>
        </section>
      ) : (
        <section className="sponsor-list">
          <div className="sponsor-list-head">
            <h2>후원단체 현황</h2>
            <p>연합회의 공동사업과 문화·복지 활동을 함께 지원하는 후원단체 목록입니다.</p>
          </div>
          <div className="sponsor-rows">
            {sponsors.map((sponsor) => (
              <article key={sponsor}>
                <h3>{sponsor}</h3>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

const MEMBER_REGIONS = ['전체', '강원', '경기', '경남', '경북', '광주', '대구', '대전', '부산', '서울', '울산', '인천', '전남', '전북', '제주', '충남', '충북', '기타'] as const;

type LeadershipTab = string;

function OrganizationLeadership() {
  const navigate = useNavigate();
  const { data: leadership, loading } = useLeadership();
  const [tab, setTab] = useState<LeadershipTab>('');
  const { data: pressList } = useScrapedNewsList(1, '');

  const groups = leadership.groups;
  const activeGroupId = tab && groups.some((g) => g.id === tab) ? tab : groups[0]?.id ?? '';
  const activeGroup = groups.find((g) => g.id === activeGroupId) ?? null;

  const shareholdersMeetingNo = findDisplayNoBySourceIdxno(
    pressList.items,
    DBOA_PRESS_SOURCE_IDXNO.shareholdersMeeting,
  );

  if (loading && groups.length === 0) {
    return (
      <section className="organization-leadership" aria-label="조직 및 임원">
        <p className="organization-leadership-status">조직 정보를 불러오는 중…</p>
      </section>
    );
  }

  if (!activeGroup) return null;

  const rows = activeGroup.members;
  const showPressNote = activeGroup.groupKey === 'legal' && shareholdersMeetingNo;

  return (
    <section className="organization-leadership" aria-label="조직 및 임원">
      <div className="organization-leadership-head">
        <h2>조직 및 임원</h2>
        <p>{leadership.disclaimer}</p>
      </div>

      <div className="institution-tabs organization-tabs" role="tablist" aria-label="조직 구분">
        {groups.map((group) => (
          <button
            key={group.id}
            type="button"
            role="tab"
            aria-selected={group.id === activeGroupId}
            className={group.id === activeGroupId ? 'active' : ''}
            onClick={() => setTab(group.id)}
          >
            {leadershipTabLabel(group)}
          </button>
        ))}
      </div>

      <div className="organization-panel">
        <div className="organization-panel-meta">
          <h3>{activeGroup.title}</h3>
          {activeGroup.source ? <p className="mono organization-panel-source">{activeGroup.source}</p> : null}
        </div>
        <div className="organization-grid">
          {rows.map((row) => (
            <article key={row.id} className="organization-card">
              <span className="mono">{row.role}</span>
              <strong>{row.name}</strong>
              {row.note ? <p>{row.note}</p> : null}
            </article>
          ))}
        </div>
        {showPressNote ? (
          <div className="organization-press-note">
            <p>임원 변경·퇴임 등 공식 공고는 뉴스에서 별도 안내합니다.</p>
            <button
              type="button"
              className="organization-news-link"
              onClick={() => navigate(`/press/article/${shareholdersMeetingNo}`)}
            >
              관련 보도 보기
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function MembersPage({ meta }: { meta: ConceptPageContent }) {
  const memberGroups = useMemberGroups();
  const [region, setRegion] = useState<(typeof MEMBER_REGIONS)[number]>('전체');

  useEffect(() => {
    if (memberGroups.length === 0) return;
    const base = seoForPathname('/members');
    applyPageSeo({
      ...base,
      description: `등록 회원단체 ${memberGroups.length}개 현황. 전국 불교 종단·단체의 명칭, 대표, 소재지를 지역·키워드로 검색·열람할 수 있습니다.`,
    });
  }, [memberGroups.length]);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selectedMember, setSelectedMember] = useState<MemberGroup | null>(null);
  const pageSize = 15;
  const normalizedQuery = query.trim().toLowerCase();
  const filteredMembers = memberGroups.filter((member) => {
    const matchesRegion = region === '전체' || member.branch === region;
    const haystack = `${member.branch} ${member.name} ${member.representative} ${member.address} ${member.dharmaName ?? ''} ${member.title ?? ''}`.toLowerCase();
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
      <SubpageHero className="members-hero">
        <h1>{meta.title}</h1>
        <p>{meta.description}</p>
        <div className="members-total">
          <strong>{memberGroups.length}</strong>
          <span>개 등록 단체</span>
        </div>
      </SubpageHero>

      <OrganizationLeadership />

      <section className="members-controls" aria-label="회원단체 검색 및 필터">
        <div className="members-region-tabs" role="tablist" aria-label="지역 선택">
          {MEMBER_REGIONS.map((item) => (
            <button key={item} type="button" className={item === region ? 'active' : ''} onClick={() => changeRegion(item)}>
              {item}
            </button>
          ))}
        </div>
        <label className="members-search">
          <span className="sr-only">단체명, 대표자, 주소 검색</span>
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
              <span>{String(member.orgNo ?? (currentPage - 1) * pageSize + index + 1).padStart(3, '0')}</span>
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
        <span>{currentPage} / {totalPages}</span>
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
    { label: '순번', value: member.orgNo ? String(member.orgNo) : '—' },
    { label: '지부', value: member.branch },
    { label: '단체명', value: member.name },
    { label: '대표자 성명', value: member.representative },
    { label: '법명', value: member.dharmaName || '—' },
    { label: '직위', value: member.title || '—' },
    { label: '주소', value: member.address },
    { label: '주요 활동', value: member.activities || '지역 불교문화 교류, 공동 행사 참여, 사회공헌 협력 사업' },
  ];

  return (
    <div className="member-modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="member-modal" role="dialog" aria-modal="true" aria-labelledby="member-modal-title" onMouseDown={(event) => event.stopPropagation()}>
        <button type="button" className="member-modal-close" onClick={onClose} aria-label="회원단체 상세 닫기">
          닫기
        </button>
        <div className="member-modal-hero">
          <p className="member-modal-branch">{member.branch}</p>
          <h2 id="member-modal-title">{member.name}</h2>
          <p>회원단체의 기본 정보와 활동 개요를 확인할 수 있습니다. 지역 불교문화 교류, 공동 행사 참여, 사회공헌 협력 사업을 중심으로 연합회와 함께합니다.</p>
        </div>
        <div className="member-modal-grid">
          {detailRows.map((row) => (
            <div key={row.label}>
              <span className="member-modal-label">{row.label}</span>
              <p>{row.value}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function trainingActivityImageId(card: TrainingActivityCard): SiteImageId {
  const key = card.imageKey ?? card.id;
  return trainingActivitySiteImageId(key) ?? 'training.act-1';
}

function TrainingPage({ meta }: { meta: ConceptPageContent }) {
  const training = useTraining();
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const {
    hero,
    intro,
    courseVenue,
    valueStreams,
    courses,
    goals,
    activityCards,
    programs,
    affiliatedOrgs,
    cta,
  } = training;
  const courseOptions = courses.map((course) => course.title);

  return (
    <main className="concept-subpage training-page">
      <section className="training-hero">
        <div className="training-hero-copy">
          <h1>{hero.title}</h1>
          <p>{hero.lead}</p>
        </div>
      </section>

      <section className="training-intro" aria-label="교육 소개">
        <h2>{intro.title}</h2>
        <p>{intro.body}</p>
      </section>

      <section className="training-courses">
        <div className="training-section-head">
          <h2>교육강좌 안내</h2>
          <p>장소: {courseVenue}</p>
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
          <h3 className="training-course-goals-heading">교육 목표</h3>
          <div className="training-goal-list training-goal-list--compact">
            {goals.map((goal) => (
              <span key={goal}>{goal}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="training-values" aria-label="핵심 가치">
        <div className="training-section-head">
          <h2>핵심 가치</h2>
        </div>
        <div className="training-value-grid">
          {valueStreams.map((item) => (
            <article key={item.title} className="training-value-card">
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="training-activities">
        <div className="training-section-head">
          <h2>주요 교육 및 문화 활동</h2>
        </div>
        <div className="training-activity-grid">
          {activityCards.map((card) => (
            <article key={card.id} className="training-activity-card">
              <div className="training-activity-media" tabIndex={0}>
                <ImageSlot id={trainingActivityImageId(card)} />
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

      <section className="training-programs" aria-label="연합 교육·문화 사업">
        <div className="training-section-head">
          <h2>{programs.title}</h2>
          <p>{programs.lead}</p>
        </div>
        <ul className="training-program-list">
          {programs.items.map((item) => (
            <li key={item.title}>
              <strong>{item.title}</strong>
              <span>{item.body}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="training-orgs" aria-label="산하 교육·포교 단체">
        <div className="training-section-head">
          <h2>{affiliatedOrgs.title}</h2>
          <p>{affiliatedOrgs.lead}</p>
        </div>
        <ul className="training-org-list">
          {affiliatedOrgs.items.map((org) => (
            <li key={org.name}>
              <strong>{org.name}</strong>
              <span>{org.body}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 수료 및 법계 과정 — 임시 비표시
      <section className="training-certificates">
        <div className="training-section-head">
          <h2>수료 및 법계 과정</h2>
          <p>{certificatesIntro}</p>
        </div>
        <div className="training-certificate-track">
          {certificates.map((certificate) => (
            <article key={certificate.name}>
              <div className="training-certificate-card">
                <ImageSlot id={certificate.imageId} className="training-certificate-card__image" />
                <strong>{certificate.name}</strong>
              </div>
            </article>
          ))}
        </div>
      </section>
      */}

      <section className="training-cta" aria-label="수강 문의">
        <div className="training-section-head">
          <h2>{cta.title}</h2>
          <p>{cta.body}</p>
        </div>
        <button type="button" className="training-cta-link" onClick={() => setInquiryOpen(true)}>
          문의 접수하기
        </button>
      </section>

      <TrainingCourseInquiryModal
        open={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        courseOptions={courseOptions}
      />
    </main>
  );
}

function CivilPage({ meta }: { meta: ConceptPageContent }) {
  const userDefaults = useFormUserDefaults();
  const [type, setType] = useState('일반 문의');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');
  const [prefilled, setPrefilled] = useState(false);

  useEffect(() => {
    if (prefilled || (!userDefaults.name && !userDefaults.email && !userDefaults.phone)) return;
    if (userDefaults.name) setName(userDefaults.name);
    if (userDefaults.email) setEmail(userDefaults.email);
    if (userDefaults.phone) setPhone(userDefaults.phone);
    setPrefilled(true);
  }, [userDefaults, prefilled]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setError('');
    try {
      await postJson('/api/inquiries', {
        name: name || null,
        phone: phone || null,
        email: email || null,
        subject: `[${type}] ${name || '민원'} 문의`,
        message,
      });
      setStatus('done');
      setMessage('');
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : '접수에 실패했습니다.');
    }
  };

  return (
    <main className="concept-subpage">
      <SubpageHero>
        <h1>{meta.title}</h1>
        <p>{meta.description}</p>
      </SubpageHero>

      <form className="civil-form" onSubmit={onSubmit}>
        <label>
          민원 유형
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option>일반 문의</option>
            <option>행정 민원</option>
            <option>회원단체 문의</option>
            <option>교육 및 수련 문의</option>
          </select>
        </label>
        <label>
          성명
          <input
            type="text"
            placeholder="홍길동"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
        </label>
        <label>
          연락처
          <input
            type="tel"
            placeholder="010-0000-0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            autoComplete="tel"
          />
        </label>
        <label>
          이메일
          <input
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </label>
        <label className="wide">
          민원 내용
          <textarea placeholder="문의하실 내용을 입력해주세요." value={message} onChange={(e) => setMessage(e.target.value)} required />
        </label>
        {status === 'done' ? (
          <p className="wide civil-form-feedback" role="status">
            민원이 접수되었습니다. 사무국에서 확인 후 안내드리겠습니다.
          </p>
        ) : null}
        {status === 'error' ? (
          <p className="wide civil-form-feedback civil-form-feedback--error" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" disabled={status === 'loading'}>
          {status === 'loading' ? '접수 중…' : '민원 접수하기'}
        </button>
      </form>
    </main>
  );
}
