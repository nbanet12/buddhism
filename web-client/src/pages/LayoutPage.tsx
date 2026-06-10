import { useCallback, useLayoutEffect, useState } from 'react';
import { Placeholder, Progress, ScrollSection, SimpleScrollSection, TiltCard, TopBar } from '../components/Primitives';
import { ScrollLayoutProvider, useSimpleScrollLayout } from '../context/ScrollLayoutContext';
import { useIsMobileLayout } from '../hooks/useIsMobileLayout';
import { useScrollProgressForElement } from '../hooks/useScrollProgress';
import { STACK_CARD_DWELL_END, STACK_CARD_SCROLL_HI, STACK_CARD_SCROLL_LO } from '../lib/stackScrollBand';
import type { SceneComponent, SectionMeta, TweakConfig } from '../types/site';

export const LAYOUT_SECTIONS: SectionMeta[] = [
  { id: 'layout-cover', label: 'Layout overview', num: 'Layout - 01' },
  { id: 'layout-split', label: 'Split layout', num: 'Split - 02' },
  { id: 'layout-stack-y', label: 'Vertical stack', num: 'Stack - 03' },
  { id: 'layout-cards', label: 'Tilt cards', num: 'Cards - 04' },
  { id: 'layout-bento', label: 'Bento grid', num: 'Bento - 05' },
  { id: 'layout-marquee', label: 'Large type', num: 'Type - 06' },
  { id: 'layout-quote', label: 'Focus block', num: 'Focus - 07' },
  { id: 'layout-gallery', label: 'Horizontal gallery', num: 'Gallery - 08' },
  { id: 'layout-showcase', label: 'Slide cards', num: 'Show - 09' },
  { id: 'layout-index', label: 'Index / nav', num: 'Index - 10' },
];

function useLayoutTrackProgress() {
  const [trackEl, setTrackEl] = useState<HTMLElement | null>(null);

  const setSceneRootRef = useCallback((node: HTMLDivElement | null) => {
    setTrackEl(node?.closest<HTMLElement>('.scene-track[data-section-index]') ?? null);
  }, []);

  const progress = useScrollProgressForElement(trackEl);

  return { setSceneRootRef, progress, trackEl };
}

export function LayoutPage({
  active,
  tweaks,
  hintVisible,
}: {
  active: number;
  tweaks: TweakConfig;
  hintVisible: boolean;
}) {
  const isMobileLayout = useIsMobileLayout();

  return (
    <ScrollLayoutProvider mode={isMobileLayout ? 'simple' : 'interactive'}>
      {tweaks.showTopbar && !isMobileLayout ? (
        <TopBar active={active} total={LAYOUT_SECTIONS.length} sectionLabel={LAYOUT_SECTIONS[active]?.label} />
      ) : null}

      <main className={`stage layout-stage${isMobileLayout ? ' stage--simple-scroll' : ''}`}>
        {isMobileLayout ? (
          LAYOUT_SCENES.map((Scene, index) => {
            const section = LAYOUT_SECTIONS[index];
            return (
              <SimpleScrollSection key={section.id} index={index} label={section.label} num={section.num}>
                <Scene />
              </SimpleScrollSection>
            );
          })
        ) : (
          <>
            <section className="layout-first-section" data-section-index={0} data-screen-label="01 Layout overview">
              <LayoutCoverScene />
            </section>

            {LAYOUT_SCENES.slice(1).flatMap((Scene, sceneIndex) => {
              const index = sceneIndex + 1;
              const section = LAYOUT_SECTIONS[index];
              const needsLongTrack =
                section.id === 'layout-stack-y' || section.id === 'layout-gallery' || section.id === 'layout-showcase';
              const trackHeight = needsLongTrack
                ? Math.max(
                    280,
                    tweaks.trackHeight * (section.id === 'layout-stack-y' ? 3.45 : 1.8),
                  )
                : tweaks.trackHeight;

              const sectionEl = (
                <ScrollSection
                  key={section.id}
                  index={index}
                  total={LAYOUT_SECTIONS.length}
                  label={section.label}
                  num={section.num}
                  trackHeight={`${trackHeight}vh`}
                  scaleMin={tweaks.scaleMin}
                  blurMax={tweaks.blurMax}
                  {...(section.id === 'layout-stack-y'
                    ? { sceneRecedeStart: 0.78 as const, sceneFadeStart: 0.9 as const }
                    : {})}
                >
                  <Scene />
                </ScrollSection>
              );

              if (section.id !== 'layout-stack-y') return [sectionEl];
              return [
                sectionEl,
                <div
                  key="layout-gap-after-stack"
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
          </>
        )}
      </main>

      {tweaks.showProgress && !isMobileLayout ? <Progress sections={LAYOUT_SECTIONS} active={active} /> : null}

      {tweaks.showHint && hintVisible && !isMobileLayout ? (
        <div className="cursor-hint">
          <span>Scroll</span>
          <span className="line" />
          <span>{LAYOUT_SECTIONS.length} layout sections</span>
        </div>
      ) : null}
    </ScrollLayoutProvider>
  );
}

function LayoutCoverScene() {
  const cards = ['Header band', 'Hero visual', 'Key cards', 'Detail blocks'];
  const blocks = ['A', 'B', 'C', 'D', 'E', 'F'];

  return (
    <div className="layout-page layout-page-scene">
      <div className="layout-shell">
        <header className="layout-nav">
          <span className="mono">layout test</span>
          <div>
            <span />
            <span />
            <span />
          </div>
        </header>

        <section className="layout-hero">
          <div className="layout-copy">
            <span className="mono">main page wireframe</span>
            <h1>
              A landing layout<br />
              in placeholder copy.
            </h1>
            <p>
              This screen is for structure only—not final content. Temporary text and flat boxes make spacing,
              rhythm, and flow easy to judge at a glance.
            </p>
          </div>
          <div className="layout-visual">
            <span className="mono">hero image box</span>
          </div>
        </section>

        <section className="layout-card-grid" aria-label="Primary layout cards">
          {cards.map((card, index) => (
            <article key={card} className="layout-card">
              <span className="mono">0{index + 1}</span>
              <h2>{card}</h2>
              <p>Dummy paragraph. We only check box height and text rhythm here, not real messaging.</p>
            </article>
          ))}
        </section>

        <section className="layout-bento" aria-label="Content placement sample">
          <div className="layout-bento-large">
            <span className="mono">feature area</span>
            <h2>Wide content shell</h2>
          </div>
          {blocks.map((block) => (
            <div key={block} className="layout-tile">
              <span>{block}</span>
            </div>
          ))}
        </section>

        <footer className="layout-footer">
          <span className="mono">footer placeholder</span>
          <p>
            Sections below demo the same interactions with color blocks and English dummy copy—scroll-linked
            motion, galleries, and stacked cards.
          </p>
        </footer>
      </div>
    </div>
  );
}

function LayoutSplitScene() {
  return (
    <div className="split-grid layout-demo">
      <div className="left">
        <span className="mono">split layout</span>
        <TiltCard className="feature-image">
          <Placeholder label="large color block" style={{ height: '100%' }} />
        </TiltCard>
      </div>
      <div className="right" style={{ justifyContent: 'space-between' }}>
        <div className="kicker">
          Two columns for <em style={{ color: 'var(--accent)', fontStyle: 'italic' }}>balanced copy</em>
        </div>
        <p className="body">
          Dummy paragraph. The image is a flat color block; scroll to see the section pin, then ease back as you
          leave the track.
        </p>
        <div className="layout-chip-row">
          <span className="mono">left visual</span>
          <span className="mono">right copy</span>
        </div>
      </div>
    </div>
  );
}

/** Full-width cards rise from the bottom of the sticky scene and stack (same behavior as concept stack section). */
const LAYOUT_STACK_LAYERS = [
  {
    kicker: 'Layer',
    title: 'Foundation',
    meta: 'Baseline grid',
    body: 'Establish spacing, type scale, and container width before dropping in real assets.',
    img: 'wireframe / base layer',
    stat: '01',
    statLabel: 'structure',
  },
  {
    kicker: 'Layer',
    title: 'Content',
    meta: 'Copy & media',
    body: 'Swap placeholders for photography, headlines, and CTAs while keeping the same motion hooks.',
    img: 'content block / media',
    stat: '02',
    statLabel: 'fill-in',
  },
  {
    kicker: 'Layer',
    title: 'Motion',
    meta: 'Scroll link',
    body: 'Progress drives transforms so designers can preview pacing without extra JavaScript.',
    img: 'motion / scroll',
    stat: '03',
    statLabel: 'interaction',
  },
  {
    kicker: 'Layer',
    title: 'Polish',
    meta: 'Final pass',
    body: 'Tune blur, scale, and overlap so stacked panels read clearly on large and small viewports.',
    img: 'polish / overlay',
    stat: '04',
    statLabel: 'finish',
  },
] as const;

function LayoutStackYSceneSimple() {
  return (
    <div className="simple-stack-scene">
      <header className="section-head section-head--wide">
        <span className="mono">vertical stack</span>
        <h2 className="layout-section-title">Stacked content blocks</h2>
      </header>
      <div className="simple-card-stack">
        {LAYOUT_STACK_LAYERS.map((layer) => (
          <article key={layer.title} className="show-card show-card--static">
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
        ))}
      </div>
    </div>
  );
}

function LayoutStackYSceneInteractive() {
  const layers = LAYOUT_STACK_LAYERS;
  const { setSceneRootRef, progress, trackEl } = useLayoutTrackProgress();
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
  const band =
    (Math.max(STACK_CARD_SCROLL_LO, Math.min(STACK_CARD_SCROLL_HI, progress)) - STACK_CARD_SCROLL_LO) / bandSpan;
  const dwellEnd = Math.max(0.08, STACK_CARD_DWELL_END);
  const denom = layers.length - 1;
  const continuous = band < dwellEnd ? (band / dwellEnd) * denom : denom;
  const activeIndex = Math.round(continuous);
  const travel = sectionTravelPx;

  const goTo = (target: number) => {
    if (!trackEl) return;
    const rect = trackEl.getBoundingClientRect();
    const total = Math.max(1, rect.height - window.innerHeight);
    const targetBand =
      target >= denom ? dwellEnd + (1 - dwellEnd) * 0.52 : (target / denom) * dwellEnd;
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 10 }}>
          {layers.map((layer, index) => (
            <button
              key={layer.title}
              type="button"
              className={`gal-dot ${index === activeIndex ? 'active' : ''}`}
              onClick={() => goTo(index)}
              aria-label={`View ${layer.title}`}
            />
          ))}
        </div>
        <span className="mono">Scroll to stack — {layers.length} panels</span>
      </div>
    </div>
  );
}

function LayoutStackYScene() {
  const simpleScroll = useSimpleScrollLayout();
  return simpleScroll ? <LayoutStackYSceneSimple /> : <LayoutStackYSceneInteractive />;
}

function LayoutCardsScene() {
  const cards = [
    { tag: 'hover', title: 'Tilt cards', body: 'Cards lean slightly toward the cursor for a tactile feel.', img: 'tilt block 01' },
    { tag: 'grid', title: 'Three-up grid', body: 'Collapses to a single column on narrow breakpoints.', img: 'tilt block 02' },
    { tag: 'dummy', title: 'Placeholder body', body: 'Only flat color blocks and short copy—no real product story yet.', img: 'tilt block 03' },
  ];

  return (
    <div className="three-grid layout-demo">
      <h2>
        Interaction-first <em>card samples</em>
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

function LayoutBentoScene() {
  return (
    <div className="bento-grid layout-demo layout-color-bento">
      <div className="b-title">
        <span className="mono">bento layout</span>
        <h2>
          Box ratios and<br />
          reading order.
        </h2>
      </div>
      <Placeholder label="wide media" className="b-img" />
      <div className="b-quote">
        <span className="mono" style={{ marginBottom: 14, display: 'block' }}>copy block</span>
        <q>We only judge density and whitespace here—no real narrative yet.</q>
      </div>
      <div className="b-stat">
        <span className="mono">number block</span>
        <div>
          <div className="n">04</div>
          <p className="sans" style={{ fontSize: 13, color: 'var(--ink-2)', marginTop: 8, lineHeight: 1.5 }}>
            Uneven tiles share one viewport so you can stress-test alignment and contrast.
          </p>
        </div>
      </div>
      <div className="b-mini">
        <div className="b-mini-content" style={{ position: 'relative', zIndex: 1 }}>
          <span className="mono">mini</span>
          <p style={{ fontFamily: 'Fraunces, serif', fontSize: 22, lineHeight: 1.3, marginTop: 12, fontWeight: 300 }}>
            “Small emphasis slot”
          </p>
        </div>
        <div className="ph-bg" />
      </div>
    </div>
  );
}

function LayoutMarqueeScene() {
  return (
    <div className="marquee-scene layout-demo" style={{ flex: 1, paddingTop: '4vh', gap: '4vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span className="mono">large typography</span>
        <span className="mono">05</span>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '2vh', overflow: 'hidden' }}>
        <div className="marquee-row" style={{ flexWrap: 'wrap', gap: '0 4vw', whiteSpace: 'normal' }}>
          <span>Grid.</span>
          <span>Cards.</span>
          <span>Scroll.</span>
        </div>
        <div className="marquee-row" style={{ flexWrap: 'wrap', gap: '0 4vw', whiteSpace: 'normal', justifyContent: 'flex-end', opacity: 0.62 }}>
          <span>Motion.</span>
          <span>Blocks.</span>
        </div>
      </div>
      <div className="layout-chip-row" style={{ borderTop: '1px solid var(--rule)', paddingTop: 22 }}>
        <span className="mono">dummy words</span>
        <span className="mono">layout rhythm</span>
      </div>
    </div>
  );
}

function LayoutQuoteScene() {
  return (
    <div className="quote-grid layout-demo">
      <TiltCard className="quote-visual" max={6}>
        <Placeholder label="focus visual" className="quote-image" />
      </TiltCard>
      <div className="quote-copy">
        <span className="mono" style={{ marginBottom: 24, display: 'block' }}>focus section</span>
        <p className="big">
          “One bold line meets a <em>large image field</em> in a single sticky scene.”
        </p>
        <div className="quote-tags">
          <span className="mono">visual emphasis</span>
          <span className="mono">sticky scroll scene</span>
        </div>
      </div>
      <div className="att">
        Supporting dummy copy only—this block exists to preview interaction and layout, not a real campaign line.
      </div>
    </div>
  );
}

const LAYOUT_GALLERY_CARDS = [
  { tag: 'A', title: 'Gallery card 01', body: 'The horizontal track shifts with scroll progress through this section.', img: 'gallery block 01' },
  { tag: 'B', title: 'Gallery card 02', body: 'Content is intentionally flat color—swap in photography later.', img: 'gallery block 02' },
  { tag: 'C', title: 'Gallery card 03', body: 'Click a dot or card to smooth-scroll to that position.', img: 'gallery block 03' },
] as const;

function LayoutGallerySceneSimple() {
  return (
    <div className="simple-gallery-scene">
      <header className="section-head">
        <span className="mono">horizontal gallery</span>
        <h2 className="layout-section-title">Gallery cards</h2>
      </header>
      <div className="simple-card-list">
        {LAYOUT_GALLERY_CARDS.map((card) => (
          <article key={card.tag} className="gal-card gal-card--static">
            <Placeholder label={card.img} style={{ width: '100%', aspectRatio: '16 / 10' }} />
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

function LayoutGallerySceneInteractive() {
  const cards = LAYOUT_GALLERY_CARDS;
  const { setSceneRootRef, progress, trackEl } = useLayoutTrackProgress();
  const band = (Math.max(0.1, Math.min(0.62, progress)) - 0.1) / (0.62 - 0.1);
  const continuous = band * (cards.length - 1);
  const activeIndex = Math.round(continuous);
  const trackTransform = `translateX(calc(${-continuous} * (60% + 2vw)))`;

  const goTo = (target: number) => {
    if (!trackEl) return;
    const rect = trackEl.getBoundingClientRect();
    const total = Math.max(1, rect.height - window.innerHeight);
    const denom = Math.max(1, cards.length - 1);
    const targetProgress = 0.1 + (target / denom) * (0.62 - 0.1);
    window.scrollTo({ top: window.scrollY + rect.top + targetProgress * total, behavior: 'smooth' });
  };

  const stepGallery = (delta: number) => {
    goTo(Math.max(0, Math.min(cards.length - 1, activeIndex + delta)));
  };

  return (
    <div ref={setSceneRootRef} style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingTop: '4vh', gap: '3vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <span className="mono">horizontal gallery</span>
          <h2 className="layout-section-title">Scroll-linked horizontal gallery</h2>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button type="button" className="gal-btn" onClick={() => stepGallery(-1)} disabled={activeIndex === 0} aria-label="Previous card">
            ←
          </button>
          <button type="button" className="gal-btn" onClick={() => stepGallery(1)} disabled={activeIndex === cards.length - 1} aria-label="Next card">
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
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
      <div className="layout-chip-row">
        <div style={{ display: 'flex', gap: 10 }}>
          {cards.map((card, index) => (
            <button key={card.tag} className={`gal-dot ${index === activeIndex ? 'active' : ''}`} onClick={() => goTo(index)} aria-label={`View ${card.title}`} />
          ))}
        </div>
        <span className="mono">{String(activeIndex + 1).padStart(2, '0')} / {String(cards.length).padStart(2, '0')} - scroll linked</span>
      </div>
    </div>
  );
}

function LayoutGalleryScene() {
  const simpleScroll = useSimpleScrollLayout();
  return simpleScroll ? <LayoutGallerySceneSimple /> : <LayoutGallerySceneInteractive />;
}

const LAYOUT_SHOWCASE_ITEMS = [
  { kicker: 'slide', title: 'Slide card 01', meta: 'dummy state', body: 'Panels enter from the side as scroll progress advances.', img: 'slide block 01', stat: '01', statLabel: 'step one' },
  { kicker: 'stack', title: 'Slide card 02', meta: 'dummy state', body: 'The prior card softens while the next one slides forward.', img: 'slide block 02', stat: '02', statLabel: 'step two' },
  { kicker: 'motion', title: 'Slide card 03', meta: 'dummy state', body: 'Same mechanic, no narrative—structure review only.', img: 'slide block 03', stat: '03', statLabel: 'step three' },
] as const;

function LayoutShowcaseSceneSimple() {
  return (
    <div className="simple-showcase-scene">
      <header className="section-head">
        <span className="mono">stacked cards</span>
        <h2 className="layout-section-title">Slide cards</h2>
      </header>
      <div className="simple-card-stack">
        {LAYOUT_SHOWCASE_ITEMS.map((item) => (
          <article key={item.title} className="show-card show-card--static">
            <div className="show-card-grid">
              <Placeholder label={item.img} className="show-card-img" />
              <div className="show-card-body">
                <span className="mono" style={{ color: 'var(--accent)' }}>{item.kicker}</span>
                <h3>{item.title}</h3>
                <span className="mono" style={{ color: 'var(--ink-3)' }}>{item.meta}</span>
                <p>{item.body}</p>
                <div className="show-card-stat">
                  <span className="n">{item.stat}</span>
                  <span className="lbl">{item.statLabel}</span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function LayoutShowcaseSceneInteractive() {
  const items = LAYOUT_SHOWCASE_ITEMS;
  const { setSceneRootRef, progress, trackEl } = useLayoutTrackProgress();
  const band = (Math.max(0.1, Math.min(0.62, progress)) - 0.1) / (0.62 - 0.1);
  const continuous = band * (items.length - 1);
  const activeIndex = Math.round(continuous);

  const goTo = (target: number) => {
    if (!trackEl) return;
    const rect = trackEl.getBoundingClientRect();
    const total = Math.max(1, rect.height - window.innerHeight);
    const denom = Math.max(1, items.length - 1);
    const targetBand = target / denom;
    const targetProgress = 0.1 + targetBand * (0.62 - 0.1);
    window.scrollTo({ top: window.scrollY + rect.top + targetProgress * total, behavior: 'smooth' });
  };

  const stepShowcase = (delta: number) => {
    goTo(Math.max(0, Math.min(items.length - 1, activeIndex + delta)));
  };

  return (
    <div ref={setSceneRootRef} style={{ flex: 1, display: 'flex', flexDirection: 'column', paddingTop: '4vh', gap: '3vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <span className="mono">stacked cards</span>
          <h2 className="layout-section-title">Overlapping horizontal cards</h2>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <button type="button" className="gal-btn" onClick={() => stepShowcase(-1)} disabled={activeIndex === 0} aria-label="Previous card">
            ←
          </button>
          <button type="button" className="gal-btn" onClick={() => stepShowcase(1)} disabled={activeIndex === items.length - 1} aria-label="Next card">
            →
          </button>
          <span className="mono">{String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
        </div>
      </div>
      <div className="show-stage">
        {items.map((item, index) => {
          const offset = index - continuous;
          const right = offset >= 1;
          const entering = offset > 0 && offset < 1;
          const active = offset <= 0 && offset > -1;
          const translateX = right ? '110%' : entering ? `${offset * 110}%` : active ? `${-offset * 8}%` : '-12%';
          const scale = right ? 0.92 : entering ? 0.94 + (1 - offset) * 0.06 : active ? 1 + offset * 0.1 : 0.86;
          const opacity = right ? 0 : entering ? 1 - offset * 0.4 : active ? 1 + offset * 0.55 : 0;
          const blur = active ? -offset * 6 : offset <= -1 ? 8 : 0;

          return (
            <article
              key={item.title}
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
                <Placeholder label={item.img} className="show-card-img" />
                <div className="show-card-body">
                  <span className="mono" style={{ color: 'var(--accent)' }}>{item.kicker}</span>
                  <h3>{item.title}</h3>
                  <span className="mono" style={{ color: 'var(--ink-3)' }}>{item.meta}</span>
                  <p>{item.body}</p>
                  <div className="show-card-stat">
                    <span className="n">{item.stat}</span>
                    <span className="lbl">{item.statLabel}</span>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <div className="layout-chip-row">
        <div style={{ display: 'flex', gap: 10 }}>
          {items.map((item, index) => (
            <button key={item.title} type="button" className={`gal-dot ${index === activeIndex ? 'active' : ''}`} onClick={() => goTo(index)} aria-label={`View ${item.title}`} />
          ))}
        </div>
        <span className="mono">scroll driven cards</span>
      </div>
    </div>
  );
}

function LayoutShowcaseScene() {
  const simpleScroll = useSimpleScrollLayout();
  return simpleScroll ? <LayoutShowcaseSceneSimple /> : <LayoutShowcaseSceneInteractive />;
}

function LayoutIndexScene() {
  const rows = [
    { n: '01', title: 'Hero / Cover', meta: 'First-screen wireframe', label: 'view' },
    { n: '02', title: 'Split section', meta: 'Two-column rhythm', label: 'view' },
    { n: '03', title: 'Vertical stack', meta: 'Bottom-up stacked cards', label: 'view' },
    { n: '04', title: 'Tilt cards', meta: 'Pointer micro-interaction', label: 'view' },
    { n: '05', title: 'Bento grid', meta: 'Asymmetric tiles', label: 'view' },
    { n: '06', title: 'Large type', meta: 'Marquee-style headline', label: 'view' },
    { n: '07', title: 'Focus block', meta: 'Quote + visual pair', label: 'view' },
    { n: '08', title: 'Horizontal gallery', meta: 'Scroll-linked track', label: 'view' },
    { n: '09', title: 'Slide cards', meta: 'Horizontal overlap', label: 'view' },
    { n: '10', title: 'Index / nav', meta: 'Row list pattern', label: 'view' },
  ];

  return (
    <div style={{ flex: 1, paddingTop: '4vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '4vh' }}>
        <h2 className="layout-section-title">Section index and navigation pattern</h2>
        <span className="mono">index layout</span>
      </div>
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {rows.map((row) => (
          <div className="index-row" key={row.n}>
            <span className="n">{row.n}</span>
            <span>{row.title}</span>
            <span className="meta">{row.meta}</span>
            <span className="arr">{row.label}</span>
          </div>
        ))}
      </div>
      <div className="layout-chip-row" style={{ marginTop: '3vh', paddingTop: '2vh', borderTop: '1px solid var(--rule)' }}>
        <span className="mono">layout sample complete</span>
        <span className="mono">switch to concept in tweaks</span>
      </div>
    </div>
  );
}

const LAYOUT_SCENES: SceneComponent[] = [
  LayoutCoverScene,
  LayoutSplitScene,
  LayoutStackYScene,
  LayoutCardsScene,
  LayoutBentoScene,
  LayoutMarqueeScene,
  LayoutQuoteScene,
  LayoutGalleryScene,
  LayoutShowcaseScene,
  LayoutIndexScene,
];
