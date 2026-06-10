import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImageSlot } from '../components/ImageSlot';
import { TiltCard } from '../components/Primitives';
import { useSimpleScrollLayout } from '../context/ScrollLayoutContext';
import type { SiteImageId } from './site-images';
import { galleryTrackTransform, useGalleryStep } from '../hooks/useGalleryStep';
import { useScrollProgressForElement } from '../hooks/useScrollProgress';
import {
  GALLERY_DWELL_END,
  GALLERY_SCROLL_HI,
  GALLERY_SCROLL_LO,
  STACK_CARD_DWELL_END,
  STACK_CARD_SCROLL_HI,
  STACK_CARD_SCROLL_LO,
} from '../lib/stackScrollBand';
import {
  DBOA_CORE_VALUES,
  DBOA_HERO,
  DBOA_HISTORY_HIGHLIGHTS,
  DBOA_JOIN_ROWS,
  DBOA_ORG,
  DBOA_SECTION_COPY,
  DBOA_STRATEGIC_INITIATIVES,
  DBOA_TIMELINE,
} from './dboa';
import type { SceneComponent, SectionMeta } from '../types/site';

export const SECTIONS: SectionMeta[] = [
  { id: 'cover', label: '연합회 소개', num: 'DBOA - 01' },
  { id: 'history', label: 'DBOA 소개', num: '연혁 - 02' },
  { id: 'stackShow', label: '핵심 가치', num: '가치 - 03' },
  { id: 'practice', label: '추진 사업', num: '사업 - 04' },
  { id: 'teaching', label: '비전', num: '비전 - 05' },
  { id: 'education', label: '교류·협력', num: '교류 - 06' },
  { id: 'welfare', label: '사회 공헌', num: '공헌 - 07' },
  { id: 'heritage', label: '문화 활동', num: '문화 - 08' },
  { id: 'pilgrimage', label: '연합 역사', num: '역사 - 09' },
  { id: 'join', label: '문의 안내', num: '안내 - 10' },
];

function useTrackProgress() {
  const [trackEl, setTrackEl] = useState<HTMLElement | null>(null);

  const setSceneRootRef = useCallback((node: HTMLDivElement | null) => {
    setTrackEl(node?.closest<HTMLElement>('.scene-track[data-section-index]') ?? null);
  }, []);

  const progress = useScrollProgressForElement(trackEl);

  return { setSceneRootRef, progress, trackEl };
}

function CoverScene() {
  return (
    <div className="hero-grid">
      <div className="hero-copy">
        <span className="hero-eyebrow mono">{DBOA_HERO.eyebrow}</span>
        <h1 className="hero-title">{DBOA_HERO.title}</h1>
        <p className="hero-lead">{DBOA_HERO.lead}</p>
        <p className="hero-side">{DBOA_HERO.body}</p>
      </div>
      <div className="hero-visual">
        <TiltCard className="hero-visual-card">
          <ImageSlot id="hero.cover" style={{ height: '100%', width: '100%', objectFit: 'cover' }} />
        </TiltCard>
      </div>
      <div className="hero-foot">
        <span className="mono">설립 {DBOA_ORG.founded}</span>
        <span className="mono">{DBOA_ORG.memberOrders} 종단 · 문화단체 참여</span>
      </div>
    </div>
  );
}

function HistoryScene() {
  return (
    <div className="split-grid">
      <div className="left">
        <span className="mono">{DBOA_ORG.abbr} · {DBOA_ORG.founded}</span>
        <TiltCard className="feature-image">
          <ImageSlot id="history.temple" style={{ height: '100%', width: '100%', objectFit: 'cover' }} />
        </TiltCard>
      </div>
      <div className="right split-copy">
        <header className="section-head">
          <span className="mono">{DBOA_SECTION_COPY.history.label}</span>
          <h2 className="section-title">{DBOA_SECTION_COPY.history.title}</h2>
          <p className="section-lead">{DBOA_SECTION_COPY.history.lead}</p>
        </header>
        <p className="body">{DBOA_SECTION_COPY.history.body}</p>
        <h3 className="timeline-heading mono">{DBOA_SECTION_COPY.history.timelineTitle}</h3>
        <ul className="dboa-timeline-inline">
          {DBOA_TIMELINE.map((item) => (
            <li key={item.year}>
              <span className="mono timeline-year">{item.year}</span>
              <span className="timeline-label">{item.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function StackCardsSceneSimple() {
  const layers = DBOA_CORE_VALUES;
  return (
    <div className="simple-stack-scene">
      <header className="section-head section-head--wide">
        <span className="mono">핵심 가치</span>
        <h2 className="section-title">연합회가 지향하는 가치</h2>
      </header>
      <div className="simple-card-stack">
        {layers.map((layer) => (
          <article key={layer.title} className="show-card show-card--static">
            <div className="show-card-grid">
              <ImageSlot id={layer.imageId} className="show-card-img" />
              <div className="show-card-body">
                <span className="mono" style={{ color: 'var(--accent)' }}>{layer.kicker}</span>
                <h3>{layer.title}</h3>
                <span className="mono" style={{ color: 'var(--ink-3)' }}>{layer.meta}</span>
                <p>{layer.body}</p>
                <div className="show-card-stat">
                  <span className="n">{layer.stat}</span>
                  <span className="lbl">{layer.statLabel}</span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/** 설립 취지와 주요 역할 사이 — 전폭 카드 4장이 아래에서 올라오며 이전 카드 위에 겹침 */
function StackCardsSceneInteractive() {
  const layers = DBOA_CORE_VALUES;
  const { setSceneRootRef, progress, trackEl } = useTrackProgress();
  const [stackRootEl, setStackRootEl] = useState<HTMLDivElement | null>(null);
  const [sectionTravelPx, setSectionTravelPx] = useState(() =>
    typeof window !== 'undefined' ? window.innerHeight : 1,
  );

  useLayoutEffect(() => {
    if (!stackRootEl) return;
    const scene = stackRootEl.closest('.scene');
    const measure = () => {
      const h = scene?.clientHeight ?? window.innerHeight;
      setSectionTravelPx(Math.max(1, h));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (scene) ro.observe(scene);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [stackRootEl]);

  const setStackRootRef = useCallback(
    (node: HTMLDivElement | null) => {
      setSceneRootRef(node);
      setStackRootEl(node);
    },
    [setSceneRootRef],
  );

  const bandSpan = STACK_CARD_SCROLL_HI - STACK_CARD_SCROLL_LO;
  const band = (Math.max(STACK_CARD_SCROLL_LO, Math.min(STACK_CARD_SCROLL_HI, progress)) - STACK_CARD_SCROLL_LO) / bandSpan;
  const cardSpan = Math.max(0.08, STACK_CARD_DWELL_END);
  const denom = layers.length - 1;
  const continuous = band < cardSpan ? (band / cardSpan) * denom : denom;
  const activeIndex = Math.round(continuous);
  const travel = sectionTravelPx;

  const goTo = (target: number) => {
    if (!trackEl) return;
    const rect = trackEl.getBoundingClientRect();
    const total = Math.max(1, rect.height - window.innerHeight);
    const targetBand =
      target >= denom ? cardSpan + (1 - cardSpan) * 0.52 : (target / denom) * cardSpan;
    const targetProgress = STACK_CARD_SCROLL_LO + targetBand * bandSpan;
    window.scrollTo({ top: window.scrollY + rect.top + targetProgress * total, behavior: 'smooth' });
  };

  return (
    <div ref={setStackRootRef} style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingTop: '2vh', gap: '2vh', minHeight: 0 }}>
      <div className="show-stage show-stage--stack-y" style={{ flex: 1, minHeight: 'min(52vh, 560px)' }}>
        {layers.map((layer, index) => {
          const offset = index - continuous;
          const below = offset >= 1;
          const entering = offset > 0 && offset < 1;
          const active = offset <= 0 && offset > -1;
          /* 아래로 밀 때 거리 = 스티키 scene 높이 100% → 화면(섹션) 맨 아래에서 올라오는 느낌 */
          const translateY = below
            ? `${travel}px`
            : entering
              ? `${offset * travel}px`
              : active
                ? `${-offset * 0.08 * travel}px`
                : `${-0.12 * travel}px`;
          const scale = below ? 0.92 : entering ? 0.94 + (1 - offset) * 0.06 : active ? 1 + offset * 0.1 : 0.86;
          const opacity = below ? 0 : entering ? 1 - offset * 0.4 : active ? 1 + offset * 0.38 : 0;
          const blur = active ? -offset * 2.5 : offset <= -1 ? 3 : 0;

          return (
            <article
              key={layer.title}
              className="show-card show-card--scroll-driven"
              style={{
                transform: `translateY(${translateY}) scale(${scale})`,
                opacity,
                filter: blur ? `blur(${blur}px)` : 'none',
                zIndex: Math.round(active ? 50 + offset * 20 : entering ? 20 + (1 - offset) * 30 : 1),
                pointerEvents: index === activeIndex ? 'auto' : 'none',
              }}
            >
              <div className="show-card-grid">
                <ImageSlot id={layer.imageId} className="show-card-img" />
                <div className="show-card-body">
                  <span className="mono" style={{ color: 'var(--accent)' }}>{layer.kicker}</span>
                  <h3>{layer.title}</h3>
                  <span className="mono" style={{ color: 'var(--ink-3)' }}>{layer.meta}</span>
                  <p>{layer.body}</p>
                  <div className="show-card-stat">
                    <span className="n">{layer.stat}</span>
                    <span className="lbl">{layer.statLabel}</span>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <div className="show-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="show-dots" style={{ display: 'flex', gap: 10 }}>
          {layers.map((layer, index) => (
            <button key={layer.title} type="button" className={`gal-dot ${index === activeIndex ? 'active' : ''}`} onClick={() => goTo(index)} aria-label={`${layer.title} 보기`} />
          ))}
        </div>
        <span className="mono">{DBOA_SECTION_COPY.values.footer} — {layers.length}가지</span>
      </div>
    </div>
  );
}

function StackCardsScene() {
  const simpleScroll = useSimpleScrollLayout();
  return simpleScroll ? <StackCardsSceneSimple /> : <StackCardsSceneInteractive />;
}

function PracticeScene() {
  const cards = DBOA_STRATEGIC_INITIATIVES;

  return (
    <div className="three-grid">
      <header className="section-head section-head--wide">
        <h2 className="section-title">{DBOA_SECTION_COPY.initiatives.title}</h2>
        <p className="section-lead">{DBOA_SECTION_COPY.initiatives.lead}</p>
      </header>
      {cards.map((card) => (
        <TiltCard key={card.tag} max={5}>
          <article className="card">
            <ImageSlot id={card.imageId} />
            <span className="mono">{card.tag}</span>
            <h3>{card.title}</h3>
            <p>{card.body}</p>
          </article>
        </TiltCard>
      ))}
    </div>
  );
}

function TeachingScene() {
  return (
    <div className="bento-grid">
      <div className="b-title">
        <span className="mono">{DBOA_SECTION_COPY.vision.label}</span>
        <h2>
          {DBOA_SECTION_COPY.vision.title}
          <br />
          <em>{DBOA_SECTION_COPY.vision.titleEm}</em>
        </h2>
      </div>
      <ImageSlot id="vision.exchange" className="b-img" />
      <div className="b-quote">
        <span className="mono b-quote-label">공동 메시지</span>
        <q>{DBOA_SECTION_COPY.vision.quote}</q>
      </div>
      <div className="b-stat">
        <span className="mono">핵심 가치</span>
        <div>
          <div className="n">04</div>
          <p className="sans b-stat-note">화합 · 공유 · 실천 · 전승</p>
        </div>
      </div>
      <div className="b-mini">
        <div className="b-mini-content">
          <span className="mono">연대</span>
          <p className="b-mini-quote">{DBOA_SECTION_COPY.vision.aside}</p>
        </div>
        <ImageSlot id="vision.mini" className="b-mini-bg" />
      </div>
    </div>
  );
}

function EducationScene() {
  const copy = DBOA_SECTION_COPY.exchange;
  return (
    <div className="exchange-scene">
      <header className="section-head section-head--row">
        <span className="mono">{copy.label}</span>
      </header>
      <h2 className="section-title exchange-title">{copy.title}</h2>
      <p className="exchange-lead">{copy.lead}</p>
      <ul className="value-chips" aria-label="핵심 키워드">
        {copy.chips.map((chip) => (
          <li key={chip}>{chip}</li>
        ))}
      </ul>
      <div className="exchange-foot">
        <span className="mono">회원 종단 네트워크</span>
        <span className="mono">문화 · 교육 · 포교 공동 사업</span>
      </div>
    </div>
  );
}

function WelfareScene() {
  return (
    <div className="quote-grid">
      <TiltCard className="quote-visual" max={6}>
        <ImageSlot id="welfare.campaign" className="quote-image" />
      </TiltCard>
      <div className="quote-copy">
        <span className="mono quote-label">{DBOA_SECTION_COPY.welfare.label}</span>
        <p className="big">
          {DBOA_SECTION_COPY.welfare.title}
          <br />
          <em>{DBOA_SECTION_COPY.welfare.titleEm}</em>
        </p>
        <p className="quote-body">{DBOA_SECTION_COPY.welfare.body}</p>
        <div className="quote-tags">
          {DBOA_SECTION_COPY.welfare.tags.map((tag) => (
            <span key={tag} className="mono">{tag}</span>
          ))}
        </div>
      </div>
      <div className="att">{DBOA_SECTION_COPY.welfare.note}</div>
    </div>
  );
}

const HERITAGE_CARDS: Array<{ tag: string; title: string; body: string; imageId: SiteImageId }> = [
  { tag: '문화', title: '불교문화주간', body: '불교문화주간·불교예술상·찬불가 대회 등 대중 문화 행사를 정례화합니다.', imageId: 'culture.week' },
  { tag: '명상', title: '청년명상대회', body: '청년·시민을 위한 명상대회와 웰니스 프로그램을 운영합니다.', imageId: 'culture.meditation' },
  { tag: '아카이브', title: '사찰문화 아카이브', body: '사찰·법문·전통문화 기록 및 디지털화 사업을 추진합니다.', imageId: 'culture.archive' },
];

function HeritageSceneSimple() {
  return (
    <div className="heritage-scene heritage-scene--simple">
      <header className="section-head">
        <span className="mono">{DBOA_SECTION_COPY.culture.label}</span>
        <h2 className="section-title">
          {DBOA_SECTION_COPY.culture.title}{' '}
          <em>{DBOA_SECTION_COPY.culture.titleEm}</em>
        </h2>
      </header>
      <div className="simple-card-list">
        {HERITAGE_CARDS.map((card) => (
          <article key={card.tag} className="gal-card gal-card--static">
            <ImageSlot id={card.imageId} style={{ width: '100%', aspectRatio: '16 / 10', objectFit: 'cover' }} />
            <div className="gal-meta">
              <span className="mono">{card.tag}</span>
              <h3>{card.title}</h3>
              <p>{card.body}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function HeritageSceneInteractive() {
  const cards = HERITAGE_CARDS;
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const stepPx = useGalleryStep(viewportRef);
  const { setSceneRootRef, progress, trackEl } = useTrackProgress();
  const bandSpan = GALLERY_SCROLL_HI - GALLERY_SCROLL_LO;
  const band = (Math.max(GALLERY_SCROLL_LO, Math.min(GALLERY_SCROLL_HI, progress)) - GALLERY_SCROLL_LO) / bandSpan;
  const dwellEnd = Math.max(0.08, GALLERY_DWELL_END);
  const maxIndex = Math.max(0, cards.length - 1);
  const denom = maxIndex;
  const continuous = band < dwellEnd ? (band / dwellEnd) * denom : denom;
  const activeIndex = Math.round(continuous);
  const trackTransform = galleryTrackTransform(continuous, stepPx, maxIndex);

  const goTo = (target: number) => {
    if (!trackEl) return;
    const rect = trackEl.getBoundingClientRect();
    const total = Math.max(1, rect.height - window.innerHeight);
    const targetBand =
      target >= denom ? dwellEnd + (1 - dwellEnd) * 0.52 : (target / denom) * dwellEnd;
    const targetProgress = GALLERY_SCROLL_LO + targetBand * bandSpan;
    window.scrollTo({ top: window.scrollY + rect.top + targetProgress * total, behavior: 'smooth' });
  };

  const stepGallery = (delta: number) => {
    goTo(Math.max(0, Math.min(cards.length - 1, activeIndex + delta)));
  };

  return (
    <div ref={setSceneRootRef} className="heritage-scene" style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingTop: '4vh', gap: '3vh', minHeight: 0 }}>
      <div className="gal-head">
        <header className="section-head">
          <span className="mono">{DBOA_SECTION_COPY.culture.label}</span>
          <h2 className="section-title">
            {DBOA_SECTION_COPY.culture.title}{' '}
            <em>{DBOA_SECTION_COPY.culture.titleEm}</em>
          </h2>
        </header>
        <div className="gal-controls" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button type="button" className="gal-btn" onClick={() => stepGallery(-1)} disabled={activeIndex === 0} aria-label="이전 카드">
            ←
          </button>
          <button type="button" className="gal-btn" onClick={() => stepGallery(1)} disabled={activeIndex === cards.length - 1} aria-label="다음 카드">
            →
          </button>
        </div>
      </div>
      <div className="gal-viewport" ref={viewportRef}>
        <div className="gal-track gal-track-scroll" style={{ transform: trackTransform }}>
          {cards.map((card, index) => {
            const dist = Math.abs(index - continuous);
            const isLast = index === maxIndex;
            const cardScale = isLast && activeIndex === maxIndex ? 1 : Math.max(0.92, 1 - dist * 0.06);
            return (
              <article
                key={card.tag}
                className="gal-card"
                style={{ opacity: Math.max(0.45, 1 - dist * 0.5), transform: `scale(${cardScale})` }}
                onClick={() => goTo(index)}
              >
                <ImageSlot id={card.imageId} style={{ flex: 1, minHeight: 0, width: '100%', objectFit: 'cover' }} />
                <div className="gal-meta">
                  <span className="mono">{card.tag}</span>
                  <h3 style={{ fontFamily: 'Fraunces, serif', fontWeight: 400, fontSize: 28, lineHeight: 1.15, marginTop: 10 }}>{card.title}</h3>
                  <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, lineHeight: 1.55, color: 'var(--ink-2)', marginTop: 8 }}>{card.body}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
      <div className="gal-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="gal-dots" style={{ display: 'flex', gap: 10 }}>
          {cards.map((card, index) => (
            <button key={card.tag} className={`gal-dot ${index === activeIndex ? 'active' : ''}`} onClick={() => goTo(index)} aria-label={`${card.title} 보기`} />
          ))}
        </div>
        <span className="mono">
          {String(activeIndex + 1).padStart(2, '0')} / {String(cards.length).padStart(2, '0')} · {DBOA_SECTION_COPY.culture.footer}
        </span>
      </div>
    </div>
  );
}

function HeritageScene() {
  const simpleScroll = useSimpleScrollLayout();
  return simpleScroll ? <HeritageSceneSimple /> : <HeritageSceneInteractive />;
}

function PilgrimageSceneSimple() {
  const temples = DBOA_HISTORY_HIGHLIGHTS.map((h, i) => ({
    kicker: h.tag,
    title: h.title,
    meta: 'DBOA History',
    body: h.body,
    imageId: h.imageId,
    stat: String(i + 1).padStart(2, '0'),
    statLabel: h.tag,
  }));

  return (
    <div className="pilgrimage-scene pilgrimage-scene--simple">
      <header className="section-head">
        <span className="mono">{DBOA_SECTION_COPY.network.label}</span>
        <h2 className="section-title">
          {DBOA_SECTION_COPY.network.title}{' '}
          <em>{DBOA_SECTION_COPY.network.titleEm}</em>
        </h2>
      </header>
      <div className="simple-card-stack">
        {temples.map((temple) => (
          <article key={temple.title} className="show-card show-card--static">
            <div className="show-card-grid">
              <ImageSlot id={temple.imageId} className="show-card-img" />
              <div className="show-card-body">
                <span className="mono" style={{ color: 'var(--accent)' }}>{temple.kicker}</span>
                <h3>{temple.title}</h3>
                <span className="mono" style={{ color: 'var(--ink-3)' }}>{temple.meta}</span>
                <p>{temple.body}</p>
                <div className="show-card-stat">
                  <span className="n">{temple.stat}</span>
                  <span className="lbl">{temple.statLabel}</span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function PilgrimageSceneInteractive() {
  const temples = DBOA_HISTORY_HIGHLIGHTS.map((h, i) => ({
    kicker: h.tag,
    title: h.title,
    meta: 'DBOA History',
    body: h.body,
    imageId: h.imageId,
    stat: String(i + 1).padStart(2, '0'),
    statLabel: h.tag,
  }));
  const { setSceneRootRef, progress, trackEl } = useTrackProgress();
  const bandSpan = GALLERY_SCROLL_HI - GALLERY_SCROLL_LO;
  const band = (Math.max(GALLERY_SCROLL_LO, Math.min(GALLERY_SCROLL_HI, progress)) - GALLERY_SCROLL_LO) / bandSpan;
  const dwellEnd = Math.max(0.08, GALLERY_DWELL_END);
  const denom = Math.max(1, temples.length - 1);
  const continuous = band < dwellEnd ? (band / dwellEnd) * denom : denom;
  const activeIndex = Math.round(continuous);

  const goTo = (target: number) => {
    if (!trackEl) return;
    const rect = trackEl.getBoundingClientRect();
    const total = Math.max(1, rect.height - window.innerHeight);
    const targetBand =
      target >= denom ? dwellEnd + (1 - dwellEnd) * 0.52 : (target / denom) * dwellEnd;
    const targetProgress = GALLERY_SCROLL_LO + targetBand * bandSpan;
    window.scrollTo({ top: window.scrollY + rect.top + targetProgress * total, behavior: 'smooth' });
  };

  const stepShowcase = (delta: number) => {
    goTo(Math.max(0, Math.min(temples.length - 1, activeIndex + delta)));
  };

  return (
    <div ref={setSceneRootRef} className="pilgrimage-scene" style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingTop: '4vh', gap: '3vh' }}>
      <div className="gal-head">
        <header className="section-head">
          <span className="mono">{DBOA_SECTION_COPY.network.label}</span>
          <h2 className="section-title">
            {DBOA_SECTION_COPY.network.title}{' '}
            <em>{DBOA_SECTION_COPY.network.titleEm}</em>
          </h2>
        </header>
        <div className="gal-controls" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button type="button" className="gal-btn" onClick={() => stepShowcase(-1)} disabled={activeIndex === 0} aria-label="이전 카드">
            ←
          </button>
          <button type="button" className="gal-btn" onClick={() => stepShowcase(1)} disabled={activeIndex === temples.length - 1} aria-label="다음 카드">
            →
          </button>
          <span className="mono">{String(activeIndex + 1).padStart(2, '0')} / {String(temples.length).padStart(2, '0')}</span>
        </div>
      </div>
      <div className="show-stage">
        {temples.map((temple, index) => {
          const offset = index - continuous;
          const right = offset >= 1;
          const entering = offset > 0 && offset < 1;
          const active = offset <= 0 && offset > -1;
          const translateX = right ? '110%' : entering ? `${offset * 110}%` : active ? `${-offset * 8}%` : '-12%';
          const scale = right ? 0.92 : entering ? 0.94 + (1 - offset) * 0.06 : active ? 1 + offset * 0.1 : 0.86;
          const opacity = right ? 0 : entering ? 1 - offset * 0.4 : active ? 1 + offset * 0.38 : 0;
          const blur = active ? -offset * 2.5 : offset <= -1 ? 3 : 0;

          return (
            <article
              key={temple.title}
              className="show-card show-card--scroll-driven"
              style={{
                transform: `translateX(${translateX}) scale(${scale})`,
                opacity,
                filter: blur ? `blur(${blur}px)` : 'none',
                zIndex: Math.round(active ? 50 + offset * 20 : entering ? 20 + (1 - offset) * 30 : 1),
                pointerEvents: index === activeIndex ? 'auto' : 'none',
              }}
            >
              <div className="show-card-grid">
                <ImageSlot id={temple.imageId} className="show-card-img" />
                <div className="show-card-body">
                  <span className="mono" style={{ color: 'var(--accent)' }}>{temple.kicker}</span>
                  <h3>{temple.title}</h3>
                  <span className="mono" style={{ color: 'var(--ink-3)' }}>{temple.meta}</span>
                  <p>{temple.body}</p>
                  <div className="show-card-stat">
                    <span className="n">{temple.stat}</span>
                    <span className="lbl">{temple.statLabel}</span>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <div className="gal-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="gal-dots" style={{ display: 'flex', gap: 10 }}>
          {temples.map((temple, index) => (
            <button key={temple.title} type="button" className={`gal-dot ${index === activeIndex ? 'active' : ''}`} onClick={() => goTo(index)} aria-label={`${temple.title} 보기`} />
          ))}
        </div>
        <span className="mono">{DBOA_SECTION_COPY.network.footer} — {temples.length}개</span>
      </div>
    </div>
  );
}

function PilgrimageScene() {
  const simpleScroll = useSimpleScrollLayout();
  return simpleScroll ? <PilgrimageSceneSimple /> : <PilgrimageSceneInteractive />;
}

function JoinScene() {
  const navigate = useNavigate();
  const rows = DBOA_JOIN_ROWS;
  const simpleScroll = useSimpleScrollLayout();

  const goHref = (href: string) => {
    navigate(href.startsWith('/') ? href : `/${href.replace(/^#/, '')}`);
  };

  return (
    <div className="join-scene">
      <header className="section-head section-head--row join-head">
        <div>
          <span className="mono">문의 안내</span>
          <h2 className="section-title">
            {DBOA_SECTION_COPY.contact.title}{' '}
            <em>{DBOA_SECTION_COPY.contact.titleEm}</em>
          </h2>
          <p className="section-lead">{DBOA_SECTION_COPY.contact.tagline}</p>
        </div>
      </header>
      <div className="index-list" style={{ flex: simpleScroll ? undefined : 1, overflow: simpleScroll ? 'visible' : 'hidden' }}>
        {rows.map((row) => (
          <div
            className="index-row"
            key={row.n}
            role={row.href ? 'link' : undefined}
            tabIndex={row.href ? 0 : undefined}
            onClick={() => {
              if (row.href) goHref(row.href);
            }}
            onKeyDown={(event) => {
              if (row.href && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault();
                goHref(row.href);
              }
            }}
          >
            <span className="n">{row.n}</span>
            <span>{row.title}</span>
            <span className="meta">{row.meta}</span>
            <span className="arr">{row.label}</span>
          </div>
        ))}
      </div>
      <div className="join-foot">
        <span className="mono">{DBOA_ORG.nameKo}</span>
        <span className="mono">{DBOA_ORG.hq}</span>
      </div>
    </div>
  );
}

export const SCENES: SceneComponent[] = [
  CoverScene,
  HistoryScene,
  StackCardsScene,
  PracticeScene,
  TeachingScene,
  EducationScene,
  WelfareScene,
  HeritageScene,
  PilgrimageScene,
  JoinScene,
];
