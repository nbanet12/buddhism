import { buildPaginationItems } from '../lib/pagination';

interface AdministrationPaginationProps {
  current: number;
  total: number;
  onPage: (page: number) => void;
  className?: string;
}

export function AdministrationPagination({
  current,
  total,
  onPage,
  className = 'administration-pagination',
}: AdministrationPaginationProps) {
  const safeTotal = Math.max(1, total);
  const safeCurrent = Math.min(Math.max(1, current), safeTotal);
  const items = buildPaginationItems(safeCurrent, safeTotal);

  return (
    <nav className={className} aria-label="페이지 이동">
      <button
        type="button"
        className="administration-page-nav"
        disabled={safeCurrent <= 1}
        onClick={() => onPage(safeCurrent - 1)}
      >
        이전
      </button>
      <div className="administration-page-list">
        {items.map((item) =>
          item.type === 'ellipsis' ? (
            <span key={item.key} className="administration-page-ellipsis" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={item.page}
              type="button"
              className={item.page === safeCurrent ? 'active' : undefined}
              aria-current={item.page === safeCurrent ? 'page' : undefined}
              onClick={() => onPage(item.page)}
            >
              {item.page}
            </button>
          ),
        )}
      </div>
      <button
        type="button"
        className="administration-page-nav"
        disabled={safeCurrent >= safeTotal}
        onClick={() => onPage(safeCurrent + 1)}
      >
        다음
      </button>
    </nav>
  );
}
