import { useLocation, useNavigate } from 'react-router-dom';
import { useScrapedNewsList } from '../hooks/useScrapedNews';
import { formatPressDate } from '../lib/scraped-news';

const SIDEBAR_LIMIT = 8;
const LOGO_THUMB_RE = /snslogo|\/image\/logo\//i;

interface PressArticleAsideProps {
  currentDisplayNo: number;
  pressList?: string;
}

export function PressArticleAside({ currentDisplayNo, pressList = '' }: PressArticleAsideProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const listState = pressList || (location.state as { pressList?: string } | null)?.pressList || '';
  const { data, loading, error } = useScrapedNewsList(1, '');

  const items = data.items.filter((row) => row.displayNo !== currentDisplayNo).slice(0, SIDEBAR_LIMIT);

  const openArticle = (displayNo: number) => {
    navigate(`/press/article/${displayNo}`, { state: { pressList: listState } });
  };

  const goList = () => navigate(listState ? `/press${listState}` : '/press');

  return (
    <aside className="press-article-aside" aria-label="다른 보도">
      <div className="press-article-aside-head">
        <h2>다른 보도</h2>
      </div>

      {loading ? (
        <p className="press-article-aside-status">목록을 불러오는 중…</p>
      ) : error ? (
        <p className="press-article-aside-status">{error}</p>
      ) : items.length === 0 ? (
        <p className="press-article-aside-status">다른 보도가 없습니다.</p>
      ) : (
        <ul className="press-article-aside-list">
          {items.map((row) => {
            const thumb = row.thumbnailUrl && !LOGO_THUMB_RE.test(row.thumbnailUrl) ? row.thumbnailUrl : null;
            return (
              <li key={row.id}>
                <button
                  type="button"
                  className="press-article-aside-item"
                  onClick={() => openArticle(row.displayNo)}
                >
                  {thumb ? (
                    <span className="press-article-aside-thumb">
                      <img src={thumb} alt="" loading="lazy" decoding="async" />
                    </span>
                  ) : null}
                  <span className="press-article-aside-copy">
                    <strong>{row.title}</strong>
                    <span className="press-article-aside-date">{formatPressDate(row.publishedAt)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <button type="button" className="press-article-aside-all" onClick={goList}>
        전체 보도 목록
      </button>
    </aside>
  );
}
