import { useCallback, useLayoutEffect, useState } from 'react';
import { Placeholder, TiltCard } from '../components/Primitives';
import { useScrollProgressForElement } from '../hooks/useScrollProgress';
import {
  GALLERY_DWELL_END,
  GALLERY_SCROLL_HI,
  GALLERY_SCROLL_LO,
  STACK_CARD_DWELL_END,
  STACK_CARD_SCROLL_HI,
  STACK_CARD_SCROLL_LO,
} from '../lib/stackScrollBand';
import type { SceneComponent, SectionMeta } from '../types/site';

export const SECTIONS: SectionMeta[] = [
  { id: 'cover', label: '연합회 소개', num: '연합회 - 01' },
  { id: 'history', label: '설립 취지', num: '취지 - 02' },
  { id: 'stackShow', label: '연합의 지평', num: '지평 - 03' },
  { id: 'practice', label: '주요 역할', num: '역할 - 04' },
  { id: 'teaching', label: '공동 가치', num: '가치 - 05' },
  { id: 'education', label: '교류와 협력', num: '교류 - 06' },
  { id: 'welfare', label: '사회 공헌', num: '공헌 - 07' },
  { id: 'heritage', label: '문화와 의례', num: '문화 - 08' },
  { id: 'pilgrimage', label: '회원 종단', num: '회원 - 09' },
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
      <div style={{ alignSelf: 'end' }}>
        <h1 className="hero-title">
          한국불교를<br />
          함께 잇는<br />
          <em>연합의 길.</em>
        </h1>
      </div>
      <div style={{ display: 'grid', gridTemplateRows: '1.4fr 1fr', gap: '2vh', height: '100%' }}>
        <TiltCard>
          <Placeholder label="한국불교 종단 대표자 회의" style={{ height: '100%' }} />
        </TiltCard>
        <p className="hero-side">
          대한불교종단총연합회는 한국불교 각 종단의 상호 존중과 협력을 바탕으로
          전통문화 계승, 불교 가치 확산, 사회적 소통을 함께 만들어가는 연합 플랫폼입니다.
        </p>
      </div>
      <div className="hero-foot">
        <span className="mono">대한불교종단총연합회</span>
        <span className="mono">Korean Buddhist Orders General Association</span>
      </div>
    </div>
  );
}

function HistoryScene() {
  return (
    <div className="split-grid">
      <div className="left">
        <span className="mono">뿌리와 원력</span>
        <TiltCard className="feature-image">
          <Placeholder label="창건 도량 / 산문과 석등" style={{ height: '100%' }} />
        </TiltCard>
      </div>
      <div className="right" style={{ justifyContent: 'space-between' }}>
        <div className="kicker">
          서로 다른 전통이 만나, 한국불교의 내일을 세우는
          <em style={{ color: 'var(--accent)', fontStyle: 'italic' }}> 연대</em>
          입니다.
        </div>
        <p className="body">
          대한불교종단총연합회는 각 종단의 고유한 역사와 수행 전통을 존중하면서,
          공동 의제와 문화 사업, 대사회 활동을 함께 논의하는 협력의 장을 지향합니다.
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span className="mono">존중 · 화합 · 협력</span>
          <span className="mono">종단을 넘어 함께하는 불교</span>
        </div>
      </div>
    </div>
  );
}

/** 설립 취지와 주요 역할 사이 — 전폭 카드 4장이 아래에서 올라오며 이전 카드 위에 겹침 */
function StackCardsScene() {
  const layers = [
    { kicker: '존중', title: '종단의 고유성', meta: '전통과 수행', body: '각 종단의 역사와 의례를 동등하게 인정하고, 차이를 협력의 자원으로 삼습니다.', img: '종단 전통 / 법당과 산문', stat: '01', statLabel: '연대의 전제' },
    { kicker: '협의', title: '공동 의제', meta: '회의와 조율', body: '불교계 현안과 사회적 과제를 함께 살피며, 필요한 방향을 모색합니다.', img: '회의 / 종단 대표', stat: '02', statLabel: '의사결정' },
    { kicker: '연결', title: '교류의 장', meta: '행사와 네트워크', body: '수행·교육·문화 활동이 서로 닿을 수 있도록 만나고 배우는 접점을 넓힙니다.', img: '교류 행사 / 연등', stat: '03', statLabel: '상호 학습' },
    { kicker: '대사회', title: '함께하는 메시지', meta: '평화와 자비', body: '생명존중과 공존의 가치를 시민사회와 다음 세대에 전하기 위한 소통을 이어갑니다.', img: '사회 연대 / 봉사', stat: '04', statLabel: '가치 확산' },
  ];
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
                <Placeholder label={layer.img} className="show-card-img" />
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
        <span className="mono">스크롤로 지평 쌓기 — {layers.length}장</span>
      </div>
    </div>
  );
}

function PracticeScene() {
  const cards = [
    { tag: '협의', title: '공동 의제 논의', body: '회원 종단이 함께 불교계 현안을 살피고 필요한 협력 방향을 조율합니다.', img: '회의 / 종단 대표자' },
    { tag: '교류', title: '종단 간 연결', body: '각 종단의 수행, 교육, 포교, 문화 활동이 서로 배우고 확장될 수 있도록 잇습니다.', img: '교류 행사 / 사부대중' },
    { tag: '대사회', title: '불교 가치 확산', body: '자비와 생명존중, 평화의 메시지를 시민사회와 다음 세대에 전합니다.', img: '사회 활동 / 연등과 시민' },
  ];

  return (
    <div className="three-grid">
      <h2>
        연합은 차이를 지우지 않고 <em>함께 움직이는 일</em>입니다.
      </h2>
      {cards.map((card) => (
        <TiltCard key={card.tag} max={5}>
          <article className="card" style={{ height: '100%' }}>
            <Placeholder label={card.img} />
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
        <span className="mono">연합회의 방향</span>
        <h2>
          전통을 존중하고<br />
          미래를 <em>함께 엽니다.</em>
        </h2>
      </div>
      <Placeholder label="한국불교 문화 교류와 공동 법회" className="b-img" />
      <div className="b-quote">
        <span className="mono" style={{ marginBottom: 14, display: 'block' }}>공동 메시지</span>
        <q>한국불교의 다양한 전통은 서로를 비출 때 더 넓은 사회적 힘이 됩니다.</q>
      </div>
      <div className="b-stat">
        <span className="mono">핵심 가치</span>
        <div>
          <div className="n">03</div>
          <p className="sans" style={{ fontSize: 13, color: 'var(--ink-2)', marginTop: 8, lineHeight: 1.5 }}>
            종단 간 존중, 한국불교 문화 계승, 사회와 함께하는 자비행
          </p>
        </div>
      </div>
      <div className="b-mini">
        <div className="b-mini-content" style={{ position: 'relative', zIndex: 1 }}>
          <span className="mono">연대</span>
          <p style={{ fontFamily: 'Fraunces, serif', fontSize: 22, lineHeight: 1.3, marginTop: 12, fontWeight: 300 }}>
            “다름을 인정하는 화합이 한국불교의 공공성을 넓힙니다.”
          </p>
        </div>
        <div className="ph-bg" />
      </div>
    </div>
  );
}

function EducationScene() {
  return (
    <div className="marquee-scene" style={{ flex: 1, paddingTop: '4vh', gap: '4vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span className="mono">교류 · 협력 · 공동사업</span>
        <span className="mono">05</span>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '2vh', overflow: 'hidden' }}>
        <div className="marquee-row" style={{ flexWrap: 'wrap', gap: '0 4vw', whiteSpace: 'normal' }}>
          <span>존중.</span>
          <span>화합.</span>
          <span>연대.</span>
        </div>
        <div className="marquee-row" style={{ flexWrap: 'wrap', gap: '0 4vw', whiteSpace: 'normal', justifyContent: 'flex-end', opacity: 0.62 }}>
          <span>교류.</span>
          <span>협력.</span>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--rule)', paddingTop: 22 }}>
        <span className="mono">회원 종단 네트워크</span>
        <span className="mono">문화 · 교육 · 포교 공동사업</span>
      </div>
    </div>
  );
}

function WelfareScene() {
  return (
    <div className="quote-grid">
      <TiltCard className="quote-visual" max={6}>
        <Placeholder label="사회 공헌 / 자비와 평화 캠페인" className="quote-image" />
      </TiltCard>
      <div className="quote-copy">
        <span className="mono" style={{ marginBottom: 24, display: 'block' }}>사회 공헌</span>
        <p className="big">
          “한국불교의 자비는 사회의 아픔을 함께 살피는
          <em> 공동의 실천</em>
          입니다.”
        </p>
        <div className="quote-tags">
          <span className="mono">생명존중 · 평화 · 나눔</span>
          <span className="mono">시민사회와의 소통</span>
        </div>
      </div>
      <div className="att">
        연합회는 회원 종단과 함께 생명존중, 이웃 돌봄, 문화 나눔, 재난 극복 등
        사회적 의제에 불교적 관점과 실천을 더합니다.
      </div>
    </div>
  );
}

function HeritageScene() {
  const cards = [
    { tag: '문화', title: '한국불교 문화 계승', body: '종단별 의례와 전통문화가 다음 세대에 이어지도록 공동의 무대를 만듭니다.', img: '전통 의례 / 연등과 법구' },
    { tag: '행사', title: '공동 법회와 기념행사', body: '불교계 주요 행사와 사회적 메시지를 회원 종단이 함께 준비하고 알립니다.', img: '공동 법회 / 대중과 연등' },
    { tag: '기록', title: '연합 활동 아카이브', body: '회의, 교류, 문화사업의 과정을 투명하게 기록해 신뢰의 기반을 쌓습니다.', img: '기록 / 문서와 사진' },
  ];
  const { setSceneRootRef, progress, trackEl } = useTrackProgress();
  const bandSpan = GALLERY_SCROLL_HI - GALLERY_SCROLL_LO;
  const band = (Math.max(GALLERY_SCROLL_LO, Math.min(GALLERY_SCROLL_HI, progress)) - GALLERY_SCROLL_LO) / bandSpan;
  const dwellEnd = Math.max(0.08, GALLERY_DWELL_END);
  const denom = Math.max(1, cards.length - 1);
  const continuous = band < dwellEnd ? (band / dwellEnd) * denom : denom;
  const activeIndex = Math.round(continuous);
  const trackTransform = `translateX(calc(${-continuous} * (60% + 2vw)))`;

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
    <div ref={setSceneRootRef} style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingTop: '4vh', gap: '3vh' }}>
      <div className="gal-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <span className="mono">문화와 의례</span>
          <h2 style={{ fontFamily: 'Fraunces, serif', fontWeight: 300, fontSize: 'clamp(40px, 6vw, 96px)', lineHeight: 0.95, letterSpacing: '-0.03em', marginTop: 18 }}>
            전통의 빛이 <em style={{ color: 'var(--accent)', fontStyle: 'italic', fontWeight: 400 }}>함께</em> 이어집니다.
          </h2>
        </div>
        <div className="gal-controls" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button type="button" className="gal-btn" onClick={() => stepGallery(-1)} disabled={activeIndex === 0} aria-label="이전 카드">
            ←
          </button>
          <button type="button" className="gal-btn" onClick={() => stepGallery(1)} disabled={activeIndex === cards.length - 1} aria-label="다음 카드">
            →
          </button>
        </div>
      </div>
      <div className="gal-viewport">
        <div className="gal-track gal-track-scroll" style={{ transform: trackTransform }}>
          {cards.map((card, index) => {
            const dist = Math.abs(index - continuous);
            return (
              <article key={card.tag} className="gal-card" style={{ opacity: Math.max(0.32, 1 - dist * 0.55), transform: `scale(${Math.max(0.9, 1 - dist * 0.08)})` }} onClick={() => goTo(index)}>
                <Placeholder label={card.img} style={{ flex: 1, minHeight: 0 }} />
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
        <span className="mono">{String(activeIndex + 1).padStart(2, '0')} / {String(cards.length).padStart(2, '0')} - 스크롤로 보기</span>
      </div>
    </div>
  );
}

function PilgrimageScene() {
  const temples = [
    { kicker: '회원 네트워크', title: '회원 종단', meta: '다양한 전통의 참여', body: '각 종단의 고유한 수행과 의례를 존중하며 공동 현안을 함께 논의합니다.', img: '회원 종단 / 회의와 교류', stat: '01', statLabel: '협력 기반' },
    { kicker: '공동 사업', title: '문화 교류', meta: '행사와 전통문화', body: '연등, 의례, 포럼, 전시 등 한국불교 문화를 알리는 사업을 함께 기획합니다.', img: '문화 행사 / 연등과 대중', stat: '02', statLabel: '문화 확산' },
    { kicker: '대사회 소통', title: '공공 메시지', meta: '평화와 생명존중', body: '불교계의 공동 메시지를 사회에 전하고 시민과 만나는 접점을 넓힙니다.', img: '시민사회 / 평화 메시지', stat: '03', statLabel: '사회 소통' },
    { kicker: '미래 세대', title: '교육과 포교', meta: '다음 세대와 연결', body: '청년, 가족, 지역사회가 불교문화를 자연스럽게 만날 수 있는 길을 모색합니다.', img: '교육 / 청년과 법회', stat: '04', statLabel: '미래 연결' },
  ];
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
      <div className="gal-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <span className="mono">회원 종단과 네트워크</span>
          <h2 style={{ fontFamily: 'Fraunces, serif', fontWeight: 300, fontSize: 'clamp(40px, 6vw, 96px)', lineHeight: 0.95, letterSpacing: '-0.03em', marginTop: 18 }}>
            서로를 잇고, 사회와 <em style={{ color: 'var(--accent)', fontStyle: 'italic', fontWeight: 400 }}>소통하는</em> 길.
          </h2>
        </div>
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
                <Placeholder label={temple.img} className="show-card-img" />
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
        <span className="mono">스크롤로 네트워크 보기 - {temples.length}개 영역</span>
      </div>
    </div>
  );
}

function JoinScene() {
  const rows = [
    { n: '01', title: '연합회 소개 문의', meta: '설립 취지 · 주요 역할 · 협력 방향', label: '문의' },
    { n: '02', title: '회원 종단 협력', meta: '교류 · 공동 의제 · 행사 참여', label: '안내' },
    { n: '03', title: '문화사업 제안', meta: '전시 · 포럼 · 의례 · 교육', label: '제안' },
    { n: '04', title: '후원과 협찬 안내', meta: '공동사업 · 문화행사 · 사회공헌', label: '보기', href: '#support' },
    { n: '05', title: '언론 및 홍보 문의', meta: '보도자료 · 인터뷰 · 공식 입장', label: '문의' },
    { n: '06', title: '행사 참여 안내', meta: '법회 · 기념행사 · 대사회 캠페인', label: '참여' },
    { n: '07', title: '사무국 연락', meta: '일반 문의 · 자료 요청 · 협력 제안', label: '연락' },
  ];

  return (
    <div style={{ flex: 1, paddingTop: '4vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '4vh' }}>
        <h2 style={{ fontFamily: 'Fraunces, serif', fontWeight: 300, fontSize: 'clamp(40px, 6vw, 96px)', lineHeight: 0.95, letterSpacing: '-0.03em' }}>
          한국불교의 연대는 <em style={{ color: 'var(--accent)', fontStyle: 'italic', fontWeight: 400 }}>소통</em>에서 시작됩니다.
        </h2>
        <span className="mono">문의 안내</span>
      </div>
      <div className="index-list" style={{ flex: 1, overflow: 'hidden' }}>
        {rows.map((row) => (
          <div
            className="index-row"
            key={row.n}
            role={row.href ? 'link' : undefined}
            tabIndex={row.href ? 0 : undefined}
            onClick={() => {
              if (row.href) window.location.hash = row.href.replace('#', '');
            }}
            onKeyDown={(event) => {
              if (row.href && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault();
                window.location.hash = row.href.replace('#', '');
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
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3vh', paddingTop: '2vh', borderTop: '1px solid var(--rule)' }}>
        <span className="mono">대한불교종단총연합회</span>
        <span className="mono">함께 잇는 한국불교</span>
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
