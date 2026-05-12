import { useEffect, useState } from 'react';
import { isScrollDebugEnabled } from './lib/scrollDebug';
import { ConceptHeader } from './components/ConceptHeader';
import { SiteFooter } from './components/SiteFooter';
import {
  TweakColor,
  TweakMode,
  TweakSection,
  TweakToggle,
  TweaksPanel,
  useTweaks,
} from './components/TweaksPanel';
import { LotusBackground } from './components/LotusBackground';
import { TiltSettingsProvider } from './components/Primitives';
import { getAdministrationPostNo, getConceptPage, getNewsPostNo, type ConceptNavId } from './data/concept';
import { useActiveSection } from './hooks/useActiveSection';
import { computeTrackProgress } from './hooks/useScrollProgress';
import { AdminShell } from './admin/AdminShell';
import { LoginPage, SignupPage } from './pages/AuthPages';
import { ConceptPage } from './pages/ConceptPage';
import { LayoutPage, LAYOUT_SECTIONS } from './pages/LayoutPage';
import { SupportPage } from './pages/SupportPage';
import type { TweakConfig } from './types/site';

const TWEAK_DEFAULTS: TweakConfig = /*EDITMODE-BEGIN*/{
  "theme": "light",
  "background": "#f6efe6",
  "accent": "#d99a55",
  "accentText": "black",
  "trackHeight": 260,
  "tiltIntensity": 8,
  "blurMax": 8,
  "scaleMin": 0.86,
  "showProgress": true,
  "showTopbar": true,
  "showHint": true,
  "showLotusBg": true,
  "showScrollHud": false
}/*EDITMODE-END*/;

const THEME_COLORS = {
  dark: {
    background: '#0a0a0a',
    bg1: '#131210',
    bg2: '#1a1814',
    ink: '#f4ede4',
    ink2: '#c9c0b4',
    ink3: '#7d756a',
    rule: '#2a2722',
    accentDim: '#a86f3e',
  },
  light: {
    background: '#f6efe6',
    bg1: '#fffaf3',
    bg2: '#eadfce',
    ink: '#282119',
    ink2: '#665846',
    ink3: '#9a8973',
    rule: '#d9cbb8',
    accentDim: '#b6783f',
  },
} as const;

/** 개발 모드: 뷰포트 세로 중앙이 걸린 scene-track 기준 progress (지나간 0번 트랙은 항상 1인 것이 정상) */
function DevScrollHud() {
  const [snap, setSnap] = useState({
    scrollY: 0,
    scrollH: 0,
    innerH: 0,
    activeIdx: -1,
    activeLabel: '',
    activeP: -1,
    activeH: 0,
    /** ScrollSection이 같은 트랙에 쓰는 data-react-progress (HUD와 별도 경로) */
    reactProgressAttr: '' as string,
  });

  useEffect(() => {
    const tick = () => {
      const center = window.innerHeight / 2;
      let activeEl: HTMLElement | null = null;
      let activeIdx = -1;
      let activeLabel = '';

      const mainConcept = document.querySelector('main.concept-stage');
      const mainLayout = document.querySelector('main.layout-stage');

      if (mainConcept) {
        document.querySelectorAll<HTMLElement>('main.concept-stage .scene-track[data-section-index]').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.top <= center && r.bottom >= center) {
            const idx = Number(el.dataset.sectionIndex);
            if (Number.isFinite(idx) && (activeIdx < 0 || idx < activeIdx)) {
              activeIdx = idx;
              activeEl = el;
            }
          }
        });
        activeLabel = activeIdx >= 0 ? `concept [#${activeIdx}]` : '';
      } else if (mainLayout) {
        const cover = document.querySelector<HTMLElement>('main.layout-stage .layout-first-section');
        if (cover) {
          const r = cover.getBoundingClientRect();
          if (r.top <= center && r.bottom >= center) {
            activeIdx = 0;
            activeEl = cover;
            activeLabel = 'layout hero';
          }
        }
        document.querySelectorAll<HTMLElement>('main.layout-stage .scene-track[data-section-index]').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.top <= center && r.bottom >= center) {
            const idx = Number(el.dataset.sectionIndex);
            if (!Number.isFinite(idx)) return;
            if (activeIdx < 0 || idx < activeIdx) {
              activeIdx = idx;
              activeEl = el;
              activeLabel = `layout [#${activeIdx}]`;
            }
          }
        });
      }

      let activeP = -1;
      let activeH = 0;
      if (activeEl) {
        const r = activeEl.getBoundingClientRect();
        activeH = Math.round(r.height);
        const isCover = activeEl.classList.contains('layout-first-section');
        if (!isCover) {
          activeP = computeTrackProgress(activeEl);
        }
      }

      const reactAttr =
        activeEl && activeEl.classList.contains('scene-track')
          ? activeEl.dataset.reactProgress ?? ''
          : '';

      setSnap({
        scrollY: Math.round(window.scrollY),
        scrollH: document.documentElement.scrollHeight,
        innerH: window.innerHeight,
        activeIdx,
        activeLabel,
        activeP,
        activeH,
        reactProgressAttr: reactAttr,
      });
    };
    tick();
    window.addEventListener('scroll', tick, { passive: true });
    window.addEventListener('resize', tick);
    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener('scroll', tick, { passive: true });
      vv.addEventListener('resize', tick);
    }
    return () => {
      window.removeEventListener('scroll', tick);
      window.removeEventListener('resize', tick);
      if (vv) {
        vv.removeEventListener('scroll', tick);
        vv.removeEventListener('resize', tick);
      }
    };
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        left: 8,
        bottom: 56,
        zIndex: 20,
        padding: '8px 10px',
        background: 'rgba(0,0,0,0.88)',
        color: '#9f9',
        font: '11px/1.35 ui-monospace, monospace',
        pointerEvents: 'none',
        borderRadius: 8,
        maxWidth: 'min(96vw, 420px)',
        textAlign: 'left',
      }}
    >
      <div style={{ color: '#ff9', marginBottom: 4 }}>DEV — web-client</div>
      <div>scrollY: {snap.scrollY}</div>
      <div>document.scrollHeight: {snap.scrollH}</div>
      <div>innerHeight: {snap.innerH}</div>
      <div>
        활성: {snap.activeLabel || '(없음)'} h={snap.activeH}px
      </div>
      <div>
        HUD 계산 progress:{' '}
        {snap.activeP < 0 ? (snap.activeIdx === 0 && snap.activeLabel === 'layout hero' ? '— (short hero)' : '—') : snap.activeP.toFixed(3)}
      </div>
      <div style={{ color: snap.reactProgressAttr ? '#9cf' : '#f88' }}>
        React(data-react-progress): {snap.reactProgressAttr || '— (인트로 씬 아님 / 서브페이지 / 미마운트)'}
      </div>
      {snap.activeP >= 0 && snap.reactProgressAttr ? (
        <div
          style={{
            color: Math.abs(Number(snap.reactProgressAttr) - snap.activeP) < 0.06 ? '#8c8' : '#fc8',
          }}
        >
          차이(HUD−React): {(snap.activeP - Number(snap.reactProgressAttr)).toFixed(3)} — ~0.05 이하는 스크롤 타이밍 vs React 커밋 차이로 흔함,{' '}
          <strong style={{ color: '#ccc' }}>인터랙션 불가 원인 아님</strong>
        </div>
      ) : null}
      <div style={{ marginTop: 6, color: '#888' }}>
        모션: 부모 .scene-track의 element.style에 --scene-ty 등 CSS 변수 → .scene-surface는 stylesheet로 transform 적용. DevTools에서 .scene-track 확인.
      </div>
    </div>
  );
}

export default function App() {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [hintVisible, setHintVisible] = useState(true);
  const [route, setRoute] = useState(() => window.location.hash.replace('#', '') || 'concept');
  const [visibleRoute, setVisibleRoute] = useState(route);
  const [isLeaving, setIsLeaving] = useState(false);
  const isAdminSection = visibleRoute === 'admin' || visibleRoute.startsWith('admin/');
  const currentRoute =
    visibleRoute === 'support'
      ? 'support'
      : visibleRoute === 'login'
        ? 'login'
        : visibleRoute === 'signup'
          ? 'signup'
          : isAdminSection
            ? 'admin'
            : visibleRoute.startsWith('concept')
              ? 'concept'
              : '';
  const conceptPage = getConceptPage(visibleRoute);
  const administrationPostNo = getAdministrationPostNo(visibleRoute);
  const newsPostNo = getNewsPostNo(visibleRoute);
  const active = useActiveSection(currentRoute === '' ? LAYOUT_SECTIONS.length : 0);

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 80) setHintVisible(false);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onHashChange = () => setRoute(window.location.hash.replace('#', ''));

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // 기본 진입은 컨셉으로. (레이아웃은 토글로 접근)
  useEffect(() => {
    if (!window.location.hash) window.location.hash = 'concept';
  }, []);

  // 모바일에서는 기본적으로 연꽃 배경을 꺼서 스크롤 성능을 확보한다. (사용자가 토글로 다시 켤 수 있음)
  useEffect(() => {
    const mql = window.matchMedia?.('(max-width: 820px)');
    if (!mql) return;
    if (mql.matches && tweaks.showLotusBg) setTweak('showLotusBg', false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [visibleRoute]);

  useEffect(() => {
    if (route === visibleRoute) return;

    const goingAdmin = route === 'admin' || route.startsWith('admin/');
    const leavingAdmin = visibleRoute === 'admin' || visibleRoute.startsWith('admin/');
    // 관리자 콘솔 ↔ 사이트 전환 시 260ms 지연되면 그동안 컨셉(헤더 포함)이 남아 보이므로 즉시 반영
    if (goingAdmin || leavingAdmin) {
      setVisibleRoute(route);
      setIsLeaving(false);
      return;
    }

    setIsLeaving(true);
    const timeout = window.setTimeout(() => {
      setVisibleRoute(route);
      setIsLeaving(false);
    }, 260);

    return () => window.clearTimeout(timeout);
  }, [route, visibleRoute]);

  useEffect(() => {
    if (currentRoute === '') {
      document.documentElement.dataset.theme = 'wireframe';
      document.documentElement.style.setProperty('--bg', '#ffffff');
      document.documentElement.style.setProperty('--bg-1', '#ffffff');
      document.documentElement.style.setProperty('--bg-2', '#f3f3f3');
      document.documentElement.style.setProperty('--ink', '#111111');
      document.documentElement.style.setProperty('--ink-2', '#444444');
      document.documentElement.style.setProperty('--ink-3', '#777777');
      document.documentElement.style.setProperty('--rule', '#d6d6d6');
      document.documentElement.style.setProperty('--accent', '#111111');
      document.documentElement.style.setProperty('--accent-contrast', '#ffffff');
      document.documentElement.style.setProperty('--accent-dim', '#555555');
      return;
    }

    const theme = THEME_COLORS[tweaks.theme];
    document.documentElement.dataset.theme = tweaks.theme;
    document.documentElement.style.setProperty('--bg', tweaks.background);
    document.documentElement.style.setProperty('--bg-1', theme.bg1);
    document.documentElement.style.setProperty('--bg-2', theme.bg2);
    document.documentElement.style.setProperty('--ink', theme.ink);
    document.documentElement.style.setProperty('--ink-2', theme.ink2);
    document.documentElement.style.setProperty('--ink-3', theme.ink3);
    document.documentElement.style.setProperty('--rule', theme.rule);
    document.documentElement.style.setProperty('--accent', tweaks.accent);
    document.documentElement.style.setProperty('--accent-contrast', tweaks.accentText === 'black' ? '#0a0a0a' : '#ffffff');
    document.documentElement.style.setProperty('--accent-dim', theme.accentDim);
  }, [currentRoute, tweaks.accent, tweaks.accentText, tweaks.background, tweaks.theme]);

  useEffect(() => {
    window.__tweaks = tweaks;
  }, [tweaks]);

  useEffect(() => {
    if (!isScrollDebugEnabled()) return;
    console.warn(
      '[scrollDebug] 켜짐 — 섹션별 로그는 console.warn. 끄기: URL에서 debugScroll 제거 또는 sessionStorage.removeItem("DEBUG_SCROLL")',
    );
  }, []);

  const setTheme = (theme: TweakConfig['theme']) => {
    setTweak('theme', theme);
    setTweak('background', THEME_COLORS[theme].background);
  };

  const navigate = (target: string) => {
    if (target) {
      window.location.hash = target;
      return;
    }

    window.history.pushState(null, '', `${window.location.pathname}${window.location.search}`);
    setRoute('');
  };

  const navigateConcept = (page: ConceptNavId) => {
    if (page === 'support') {
      navigate('support');
      return;
    }
    if (page === 'login') {
      navigate('login');
      return;
    }
    if (page === 'signup') {
      navigate('signup');
      return;
    }
    if (page === 'admin') {
      navigate('admin');
      return;
    }

    navigate(page === 'intro' ? 'concept' : `concept/${page}`);
  };

  return (
    <TiltSettingsProvider intensity={tweaks.tiltIntensity}>
      {currentRoute !== 'admin' && tweaks.showLotusBg ? <LotusBackground theme={tweaks.theme} /> : null}
      <div
        className={`page-transition ${isLeaving ? 'leaving' : 'entering'}`}
        key={currentRoute === 'admin' ? `admin:${visibleRoute}` : visibleRoute || 'layout'}
        style={{ position: 'relative', zIndex: 1 }}
      >
        {currentRoute === 'support' ? (
          <>
            {tweaks.showTopbar && <ConceptHeader currentPage="support" onNavigate={navigateConcept} />}
            <SupportPage />
            <SiteFooter />
          </>
        ) : currentRoute === 'login' ? (
          <>
            {tweaks.showTopbar && <ConceptHeader currentPage="login" onNavigate={navigateConcept} />}
            <LoginPage onNavigate={navigateConcept} onLoggedIn={() => navigateConcept('intro')} />
            <SiteFooter />
          </>
        ) : currentRoute === 'signup' ? (
          <>
            {tweaks.showTopbar && <ConceptHeader currentPage="signup" onNavigate={navigateConcept} />}
            <SignupPage onNavigate={navigateConcept} />
            <SiteFooter />
          </>
        ) : currentRoute === 'admin' ? (
          <AdminShell route={visibleRoute} onNavigate={navigateConcept} />
        ) : currentRoute === 'concept' ? (
          <ConceptPage
            page={conceptPage}
            administrationPostNo={administrationPostNo}
            newsPostNo={newsPostNo}
            tweaks={tweaks}
            hintVisible={hintVisible}
            onNavigate={navigateConcept}
          />
        ) : (
          <LayoutPage active={active} tweaks={tweaks} hintVisible={hintVisible} />
        )}
      </div>

      {currentRoute !== 'admin' ? (
      <TweaksPanel title="화면 설정">
        <TweakSection title="페이지">
          <div className="twk-mode" role="radiogroup" aria-label="페이지 선택">
            <button type="button" data-active={currentRoute === '' ? '1' : '0'} role="radio" aria-checked={currentRoute === ''} onClick={() => navigate('')}>
              레이아웃
            </button>
            <button
              type="button"
              data-active={
                currentRoute === 'concept' ||
                currentRoute === 'support' ||
                currentRoute === 'login' ||
                currentRoute === 'signup'
                  ? '1'
                  : '0'
              }
              role="radio"
              aria-checked={
                currentRoute === 'concept' ||
                currentRoute === 'support' ||
                currentRoute === 'login' ||
                currentRoute === 'signup'
              }
              onClick={() => navigate('concept')}
            >
              컨셉
            </button>
          </div>
        </TweakSection>

        <TweakSection title="테마">
          <TweakMode value={tweaks.theme} onChange={setTheme} />
        </TweakSection>

        <TweakSection title="색상">
          <TweakColor label="배경색" value={tweaks.background} onChange={(value) => setTweak('background', value)} />
          <TweakColor label="메인 컬러" value={tweaks.accent} onChange={(value) => setTweak('accent', value)} />
          <div className="twk-row">
            <div className="twk-lbl">
              <span>버튼 글자색</span>
            </div>
            <div className="twk-mode" role="radiogroup" aria-label="버튼 글자색">
              <button type="button" data-active={tweaks.accentText === 'black' ? '1' : '0'} role="radio" aria-checked={tweaks.accentText === 'black'} onClick={() => setTweak('accentText', 'black')}>
                블랙
              </button>
              <button type="button" data-active={tweaks.accentText === 'white' ? '1' : '0'} role="radio" aria-checked={tweaks.accentText === 'white'} onClick={() => setTweak('accentText', 'white')}>
                화이트
              </button>
            </div>
          </div>
        </TweakSection>

        <TweakSection title="배경">
          <TweakToggle label="연꽃 배경" value={tweaks.showLotusBg} onChange={(value) => setTweak('showLotusBg', value)} />
        </TweakSection>

        {import.meta.env.DEV ? (
          <TweakSection title="개발">
            <TweakToggle label="스크롤 HUD (좌하단)" value={tweaks.showScrollHud} onChange={(value) => setTweak('showScrollHud', value)} />
          </TweakSection>
        ) : null}
      </TweaksPanel>
      ) : null}

      {import.meta.env.DEV && currentRoute !== 'admin' && tweaks.showScrollHud ? <DevScrollHud /> : null}
    </TiltSettingsProvider>
  );
}
