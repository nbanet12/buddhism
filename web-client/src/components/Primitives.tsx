import {
  createContext,
  type CSSProperties,
  type PropsWithChildren,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { useScrollProgressForElement } from '../hooks/useScrollProgress';
import type { SectionMeta } from '../types/site';

const TiltIntensityContext = createContext(8);

export function TiltSettingsProvider({
  intensity,
  children,
}: PropsWithChildren<{ intensity: number }>) {
  return <TiltIntensityContext.Provider value={intensity}>{children}</TiltIntensityContext.Provider>;
}

interface ScrollSectionProps extends PropsWithChildren {
  index: number;
  total: number;
  label: string;
  num: string;
  trackHeight?: string;
  scaleMin?: number;
  blurMax?: number;
  /** 스크롤 progress(0~1)에서 이 값 이후부터 축소·이동 시작. 기본 0.38 */
  sceneRecedeStart?: number;
  /** 이 값 이후부터 전체 씬 블러·페이드. 긴 트랙 섹션은 늦춰 마지막까지 선명하게 */
  sceneFadeStart?: number;
}

/** 모바일 등 — sticky·긴 트랙 없이 일반 문서 흐름으로 쌓는 섹션 */
export function SimpleScrollSection({
  index,
  label,
  num,
  children,
}: Pick<ScrollSectionProps, 'index' | 'label' | 'num' | 'children'>) {
  const { ref, inView } = useScrollReveal<HTMLElement>();

  return (
    <section
      ref={ref}
      className={`simple-section${inView ? ' simple-section--in-view' : ''}`}
      data-section-index={index}
      data-screen-label={`${String(index + 1).padStart(2, '0')} ${label}`}
    >
      <header className="simple-section-meta" aria-hidden="true">
        <span className="num">{num}</span>
        <span className="label">{label}</span>
      </header>
      <div className="simple-section-body">{children}</div>
    </section>
  );
}

export function ScrollSection({
  index,
  total,
  label,
  num,
  children,
  trackHeight = '180vh',
  scaleMin = 0.86,
  blurMax = 8,
  sceneRecedeStart = 0.38,
  sceneFadeStart = 0.45,
}: ScrollSectionProps) {
  const [trackEl, setTrackEl] = useState<HTMLDivElement | null>(null);
  const onTrackRef = useCallback((node: HTMLDivElement | null) => {
    setTrackEl(node);
  }, []);
  const progress = useScrollProgressForElement(trackEl);

  // 앞쪽은 읽기 여유, 뒤로 갈수록 밀려·블러·페이드 (시작을 너무 늦추면 progress는 도는데 화면이 멈춘 것처럼 보임)
  const phase = progress;
  const recedeDenom = Math.max(0.02, 1 - sceneRecedeStart);
  const fadeDenom = Math.max(0.02, 1 - sceneFadeStart);
  const recede = Math.max(0, (phase - sceneRecedeStart) / recedeDenom);
  const scale = 1 - recede * (1 - scaleMin);
  const blur = Math.max(0, (phase - sceneFadeStart) / fadeDenom) * blurMax;
  const opacity = 1 - Math.max(0, (phase - sceneFadeStart) / fadeDenom) * 0.78;
  const translateY = recede * -40;
  // z-index가 높은 이전 섹션이 반투명 상태로 위에 남을 때 클릭 가로채기 방지
  const pointerEvents = opacity < 0.42 || phase >= 0.995 ? 'none' : 'auto';

  const safeTy = Number.isFinite(translateY) ? translateY : 0;
  const safeScale = Number.isFinite(scale) ? scale : 1;
  const safeBlur = Number.isFinite(blur) ? blur : 0;
  const safeOpacity = Number.isFinite(opacity) ? opacity : 1;

  const trackStyle = {
    height: trackHeight,
    position: 'relative' as const,
    ['--scene-ty']: `${safeTy}px`,
    ['--scene-scale']: String(safeScale),
    ['--scene-blur']: `${safeBlur}px`,
    ['--scene-opacity']: String(safeOpacity),
  } as CSSProperties;

  return (
    <div
      className="scene-track"
      data-section-index={index}
      data-screen-label={`${String(index + 1).padStart(2, '0')} ${label}`}
      {...(import.meta.env.DEV ? { 'data-react-progress': progress.toFixed(4) } : {})}
      ref={onTrackRef}
      style={trackStyle}
    >
      {/* sticky는 transform과 같은 박스에 두면(특히 WebKit) 스크롤 연동이 깨질 수 있어 외곽만 sticky */}
      <div
        className="scene"
        style={{
          position: 'sticky',
          top: 0,
          // 모바일 Safari 주소창/툴바 변화로 100vh가 잘리는 문제를 줄이기 위해 dvh 사용
          height: '100dvh',
          width: '100vw',
          maxWidth: 'none',
          overflow: 'hidden',
          zIndex: total - index,
          pointerEvents,
        }}
      >
        <div className="scene-surface">
          <div className="scene-inner">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

interface TiltCardProps extends PropsWithChildren {
  className?: string;
  max?: number;
  scale?: number;
}

export function TiltCard({ children, className = '', max, scale = 1.01 }: TiltCardProps) {
  const defaultMax = useContext(TiltIntensityContext);
  const fromGlobals = typeof window !== 'undefined' ? window.__tweaks?.tiltIntensity : undefined;
  const tiltMax = max ?? fromGlobals ?? defaultMax;
  const ref = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  const onMove = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      const el = ref.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      el.style.transform = `perspective(1200px) rotateY(${x * tiltMax}deg) rotateX(${-y * tiltMax}deg)`;
      if (innerRef.current) {
        innerRef.current.style.transform = `translate3d(${x * 8}px, ${y * 8}px, 30px)`;
      }
    },
    [tiltMax],
  );

  const onLeave = useCallback(() => {
    if (ref.current) ref.current.style.transform = '';
    if (innerRef.current) innerRef.current.style.transform = '';
  }, []);

  return (
    <div
      className={`tilt-wrap ${className}`.trim()}
      style={{ '--tilt-hover-scale': String(scale) } as CSSProperties}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <div ref={ref} className="tilt">
        <div ref={innerRef} className="tilt-inner" style={{ height: '100%' }}>
          {children}
        </div>
      </div>
    </div>
  );
}

interface PlaceholderProps {
  label: string;
  style?: CSSProperties;
  className?: string;
}

export function Placeholder({ label, style, className = '' }: PlaceholderProps) {
  return <div className={`ph ${className}`} data-label={label} style={style} />;
}

interface ProgressProps {
  sections: SectionMeta[];
  active: number;
}

export function Progress({ sections, active }: ProgressProps) {
  const goTo = (index: number) => {
    // data-section-index는 .scene-track에만 둠. 레이아웃 첫 화면은 .layout-first-section (높이≈100vh로 progress가 항상 1이 되는 문제 방지)
    let el: HTMLElement | null = null;
    const stageRoot = document.querySelector('main.layout-stage, main.concept-stage');
    if (stageRoot) {
      el = stageRoot.querySelector<HTMLElement>(`[data-section-index="${String(index)}"]`);
    }
    if (!el) return;

    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <nav className="progress" aria-label="섹션 바로가기">
      {sections.map((section, index) => (
        <button
          key={section.id}
          className={index === active ? 'active' : ''}
          onClick={() => goTo(index)}
          aria-label={`${section.label} 섹션으로 이동`}
        >
          <span className="label">
            {String(index + 1).padStart(2, '0')} {section.label}
          </span>
          <span className="dot" />
        </button>
      ))}
    </nav>
  );
}

interface TopBarProps {
  active: number;
  total: number;
  sectionLabel?: string;
}

export function TopBar({ active, total, sectionLabel }: TopBarProps) {
  return (
    <div className="topbar">
      <span className="brand">대한불교종단총연합회</span>
      <div className="right">
        <span>{sectionLabel}</span>
        <span>
          {String(active + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}
