import { CONCEPT_NAV, type ConceptNavId } from '../data/concept';

interface ConceptHeaderProps {
  currentPage: ConceptNavId;
  onNavigate: (page: ConceptNavId) => void;
}

export function ConceptHeader({ currentPage, onNavigate }: ConceptHeaderProps) {
  return (
    <header className="concept-header">
      <button type="button" className="concept-header-brand" onClick={() => onNavigate('intro')}>
        <span>사단법인</span>
        <strong>한국불교종단연합회</strong>
      </button>

      <div className="concept-header-end">
        <nav className="concept-header-nav" aria-label="컨셉 페이지 이동">
          {CONCEPT_NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={item.id === currentPage ? 'active' : ''}
              data-group={item.group}
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="concept-header-auth">
          <button
            type="button"
            className={`concept-header-login${currentPage === 'login' ? ' active' : ''}`}
            onClick={() => onNavigate('login')}
          >
            로그인
          </button>
        </div>
      </div>
    </header>
  );
}
