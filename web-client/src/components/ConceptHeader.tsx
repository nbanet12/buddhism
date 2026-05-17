import { useEffect, useState } from 'react';
import { DboaLogo } from './DboaLogo';
import { CONCEPT_NAV, type ConceptNavId } from '../data/concept';
import { DBOA_ORG } from '../data/dboa';
import { useAuthSession } from '../hooks/useAuthSession';
import { clearSession, isAdminRole } from '../lib/auth';

interface ConceptHeaderProps {
  currentPage: ConceptNavId;
  onNavigate: (page: ConceptNavId) => void;
}

export function ConceptHeader({ currentPage, onNavigate }: ConceptHeaderProps) {
  const [open, setOpen] = useState(false);
  const auth = useAuthSession();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    // iOS Safari: overflow hidden만으로는 배경 스크롤이 남는 경우가 있어
    // body를 fixed로 고정하고 스크롤 위치를 복원하는 방식으로 잠금.
    const scrollY = window.scrollY;
    const prev = {
      overflow: document.body.style.overflow,
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left,
      right: document.body.style.right,
      width: document.body.style.width,
    };

    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';

    return () => {
      document.body.style.overflow = prev.overflow;
      document.body.style.position = prev.position;
      document.body.style.top = prev.top;
      document.body.style.left = prev.left;
      document.body.style.right = prev.right;
      document.body.style.width = prev.width;
      window.scrollTo({ top: scrollY });
    };
  }, [open]);

  const go = (page: ConceptNavId) => {
    setOpen(false);
    onNavigate(page);
  };

  const goLogout = () => {
    clearSession();
    setOpen(false);
  };

  return (
    <header className="concept-header" data-drawer-open={open ? '1' : '0'}>
      <button type="button" className="concept-header-brand" onClick={() => go('intro')}>
        <DboaLogo className="concept-header-logo" />
        <span className="concept-header-brand-text">
          <span>{DBOA_ORG.nameKo.slice(0, 4)}</span>
          <strong>{DBOA_ORG.nameKo.slice(4)}</strong>
        </span>
      </button>

      <div className="concept-header-end">
        <nav className="concept-header-nav" aria-label="컨셉 페이지 이동">
          {CONCEPT_NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={item.id === currentPage ? 'active' : ''}
              data-group={item.group}
              onClick={() => go(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="concept-header-auth">
          {auth.email ? (
            <div className="concept-header-auth-secondary" aria-label="계정·운영">
              <span className="concept-header-user-name mono" title={auth.email}>
                {auth.email}
              </span>
              {isAdminRole(auth.role) ? (
                <button
                  type="button"
                  className={`concept-header-login concept-header-login--admin${currentPage === 'admin' ? ' active' : ''}`}
                  onClick={() => go('admin')}
                >
                  운영
                </button>
              ) : null}
            </div>
          ) : null}
          <div className="concept-header-auth-primary">
            {auth.email ? (
              <button type="button" className="concept-header-login" onClick={goLogout}>
                로그아웃
              </button>
            ) : (
              <button
                type="button"
                className={`concept-header-login${currentPage === 'login' ? ' active' : ''}`}
                onClick={() => go('login')}
              >
                로그인
              </button>
            )}
          </div>
        </div>

        <button
          type="button"
          className="concept-header-drawer"
          aria-label={open ? '메뉴 닫기' : '메뉴 열기'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <svg
            className="concept-header-drawer-icon"
            viewBox="0 0 24 24"
            width="24"
            height="24"
            aria-hidden="true"
            focusable="false"
          >
            {open ? (
              <>
                <path d="M6 6 L18 18" />
                <path d="M18 6 L6 18" />
              </>
            ) : (
              <>
                <path d="M4 7 H20" />
                <path d="M4 12 H20" />
                <path d="M4 17 H20" />
              </>
            )}
          </svg>
        </button>
      </div>

      {open ? (
        <div className="concept-drawer" role="dialog" aria-modal="true" aria-label="메뉴">
          <button type="button" className="concept-drawer-scrim" aria-label="닫기" onClick={() => setOpen(false)} />
          <div className="concept-drawer-panel">
            <div className="concept-drawer-head">
              <div className="concept-drawer-title">
                <span className="mono">MENU</span>
                <strong>{DBOA_ORG.nameKo}</strong>
              </div>
              <button type="button" className="concept-drawer-close" onClick={() => setOpen(false)}>
                닫기
              </button>
            </div>

            <div className="concept-drawer-body">
              <div className="concept-drawer-section">
                <span className="mono">Pages</span>
                <div className="concept-drawer-list">
                  {CONCEPT_NAV.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={item.id === currentPage ? 'active' : ''}
                      onClick={() => go(item.id)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="concept-drawer-section">
                <span className="mono">Account</span>
                <div className="concept-drawer-list">
                  {auth.email ? (
                    <>
                      <span className="concept-drawer-email mono" title={auth.email}>
                        {auth.email}
                      </span>
                      {isAdminRole(auth.role) ? (
                        <button
                          type="button"
                          className={currentPage === 'admin' ? 'active' : ''}
                          onClick={() => go('admin')}
                        >
                          운영 대시보드
                        </button>
                      ) : null}
                      <button type="button" onClick={goLogout}>
                        로그아웃
                      </button>
                    </>
                  ) : (
                    <>
                      <button type="button" className={currentPage === 'login' ? 'active' : ''} onClick={() => go('login')}>
                        로그인
                      </button>
                      <button type="button" className={currentPage === 'signup' ? 'active' : ''} onClick={() => go('signup')}>
                        회원가입
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
