import { useId, type CSSProperties } from 'react';

/**
 * 배경용 움직이는 연꽃 — `gif/Lotus.html`의 SVG·애니메이션을 사이트 팔레트에 맞게 단순화(2송이).
 * (gif 폴더에 래스터 GIF를 두면 별도로 `<img>` 레이어를 쓸 수 있음.)
 */
interface LotusPalette {
  petalA: readonly [string, string, string, string];
  petalB: readonly [string, string, string];
  aura: string;
  core: readonly [string, string];
  stem: string;
  glowK: number;
}

const PALETTE_DARK: LotusPalette = {
  petalA: ['#261c22', '#3d2e38', '#56424d', '#30262a'],
  petalB: ['#2a2226', '#45343c', '#3a2e34'],
  aura: '#6e4f5e',
  core: ['#3a3026', '#7a5842'],
  stem: '#1e191c',
  glowK: 0.42,
};

const PALETTE_LIGHT: LotusPalette = {
  petalA: ['#fff6f9', '#f0d0e0', '#d4a8be', '#a87a92'],
  petalB: ['#fff8fb', '#e8c4d6', '#c49bb4'],
  aura: '#e8b8cc',
  core: ['#fff9f0', '#ffdcc4'],
  stem: '#5a4a52',
  glowK: 0.85,
};

const ARRANGEMENT = [
  { x: 360, y: 230, s: 0.65, orbit: 'a', sym: 1 },
  { x: 1180, y: 720, s: 0.85, orbit: 'c', sym: 2 },
];

function LotusSymbol({
  symId,
  palette,
  stemVariant,
  prefix,
}: {
  symId: string;
  palette: LotusPalette;
  stemVariant: 'a' | 'b';
  prefix: string;
}) {
  const [c0, c1, c2, c3] = palette.petalA;
  const [b0, b1, b2] = palette.petalB;
  const gradId = `${prefix}${symId}-petal`;
  const gradId2 = `${prefix}${symId}-petal2`;
  const coreId = `${prefix}${symId}-core`;
  const auraId = `${prefix}${symId}-aura`;
  const stemId = `${prefix}${symId}-stem`;

  const stemA = (
    <g>
      <path
        fill="none"
        stroke={`url(#${stemId})`}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.85"
        d="M 700 290 C 695 360, 680 430, 640 500 C 605 555, 595 595, 615 640 C 625 660, 640 670, 660 670"
      >
        <animate
          attributeName="d"
          dur="9s"
          repeatCount="indefinite"
          values="M 700 290 C 695 360, 680 430, 640 500 C 605 555, 595 595, 615 640 C 625 660, 640 670, 660 670;
M 700 290 C 705 365, 685 430, 650 505 C 612 562, 600 600, 622 645 C 632 663, 648 672, 668 670;
M 700 290 C 690 358, 678 432, 638 498 C 600 552, 590 592, 610 638 C 620 658, 638 668, 658 670;
M 700 290 C 695 360, 680 430, 640 500 C 605 555, 595 595, 615 640 C 625 660, 640 670, 660 670"
        />
      </path>
      <path
        fill="none"
        stroke={palette.stem}
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.55"
        d="M 705 295 C 702 365, 690 435, 655 510 C 625 565, 618 610, 638 645"
      >
        <animate
          attributeName="d"
          dur="10s"
          repeatCount="indefinite"
          values="M 705 295 C 702 365, 690 435, 655 510 C 625 565, 618 610, 638 645;
M 705 295 C 698 368, 692 438, 660 515 C 628 568, 622 612, 642 648;
M 705 295 C 706 362, 688 432, 652 508 C 622 562, 615 608, 635 642;
M 705 295 C 702 365, 690 435, 655 510 C 625 565, 618 610, 638 645"
        />
      </path>
    </g>
  );
  const stemB = (
    <g>
      <path
        fill="none"
        stroke={`url(#${stemId})`}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.85"
        d="M 700 290 C 705 365, 690 435, 660 510 C 630 565, 625 605, 645 645"
      >
        <animate
          attributeName="d"
          dur="11s"
          repeatCount="indefinite"
          values="M 700 290 C 705 365, 690 435, 660 510 C 630 565, 625 605, 645 645;
M 700 290 C 712 370, 698 440, 668 515 C 638 570, 632 610, 652 650;
M 700 290 C 700 362, 686 432, 656 506 C 628 562, 622 600, 640 640;
M 700 290 C 705 365, 690 435, 660 510 C 630 565, 625 605, 645 645"
        />
      </path>
    </g>
  );

  return (
    <symbol id={symId} viewBox="0 0 1200 800" overflow="visible">
      <defs>
        <radialGradient id={gradId} cx="50%" cy="62%" r="62%">
          <stop offset="0%" stopColor={c0} stopOpacity="0.95" />
          <stop offset="35%" stopColor={c1} stopOpacity="0.95" />
          <stop offset="70%" stopColor={c2} stopOpacity="0.92" />
          <stop offset="100%" stopColor={c3} stopOpacity="0.85" />
        </radialGradient>
        <radialGradient id={gradId2} cx="50%" cy="60%" r="65%">
          <stop offset="0%" stopColor={b0} stopOpacity="0.9" />
          <stop offset="40%" stopColor={b1} stopOpacity="0.92" />
          <stop offset="100%" stopColor={b2} stopOpacity="0.78" />
        </radialGradient>
        <radialGradient id={coreId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={palette.core[0]} stopOpacity="0.95" />
          <stop offset="40%" stopColor={palette.core[1]} stopOpacity="0.55" />
          <stop offset="100%" stopColor={palette.core[1]} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={auraId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={palette.aura} stopOpacity="0.55" />
          <stop offset="60%" stopColor={palette.aura} stopOpacity="0.18" />
          <stop offset="100%" stopColor={palette.aura} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={stemId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={palette.stem} stopOpacity="0.05" />
          <stop offset="20%" stopColor={palette.stem} stopOpacity="0.55" />
          <stop offset="60%" stopColor={palette.stem} stopOpacity="0.45" />
          <stop offset="100%" stopColor={palette.stem} stopOpacity="0.05" />
        </linearGradient>
      </defs>

      <ellipse cx="700" cy="220" rx="240" ry="170" fill={`url(#${auraId})`} filter={`url(#${prefix}auraBlur)`} />

      <g filter={`url(#${prefix}liquidStem)`}>
        <g filter={`url(#${prefix}inkBlur)`}>{stemVariant === 'a' ? stemA : stemB}</g>
      </g>

      <g filter={`url(#${prefix}liquid)`}>
        <g filter={`url(#${prefix}softBlur)`}>
          <path
            className="lotus-bg-petal lotus-bg-p1"
            d="M 560 245 C 545 200, 555 155, 590 130 C 615 145, 625 185, 615 230 C 605 255, 585 260, 560 245 Z"
            fill={`url(#${gradId2})`}
            opacity="0.85"
          />
          <path
            className="lotus-bg-petal lotus-bg-p5"
            d="M 820 240 C 840 195, 830 150, 800 125 C 770 142, 760 185, 770 230 C 780 258, 805 258, 820 240 Z"
            fill={`url(#${gradId2})`}
            opacity="0.85"
          />
          <path
            className="lotus-bg-petal lotus-bg-p2"
            d="M 605 270 C 590 220, 605 170, 645 140 C 680 160, 695 215, 685 260 C 670 285, 630 290, 605 270 Z"
            fill={`url(#${gradId})`}
            opacity="0.95"
          />
          <path
            className="lotus-bg-petal lotus-bg-p3"
            d="M 685 265 C 670 210, 685 150, 715 115 C 745 145, 760 205, 750 260 C 735 285, 705 285, 685 265 Z"
            fill={`url(#${gradId})`}
            opacity="0.97"
          />
          <path
            className="lotus-bg-petal lotus-bg-p4"
            d="M 760 268 C 745 220, 760 165, 795 140 C 830 165, 840 220, 830 265 C 815 290, 780 290, 760 268 Z"
            fill={`url(#${gradId})`}
            opacity="0.95"
          />
          <ellipse cx="700" cy="265" rx="155" ry="38" fill={`url(#${gradId})`} opacity="0.85" />
        </g>
        <ellipse
          className="lotus-bg-glow"
          cx="700"
          cy="225"
          rx="70"
          ry="40"
          fill={`url(#${coreId})`}
          filter={`url(#${prefix}softBlur)`}
        />
      </g>
    </symbol>
  );
}

export function LotusBackground({ theme }: { theme: 'dark' | 'light' }) {
  const reactId = useId().replace(/:/g, '');
  const prefix = `lb${reactId}`;
  const palette = theme === 'dark' ? PALETTE_DARK : PALETTE_LIGHT;
  const symA = `${prefix}-lotusA`;
  const symB = `${prefix}-lotusB`;
  const dispScale = 14;
  const dispScale2 = 15;
  const stemDisp = 11;

  const cssVars = {
    '--lotus-cur': '0.55',
    '--lotus-bloomGlow': String(palette.glowK),
  } as CSSProperties;

  return (
    <div className={`lotus-bg-layer lotus-bg-layer--${theme}`} style={cssVars} aria-hidden>
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="lotus-bg-svg">
        <defs>
          <filter id={`${prefix}softBlur`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <filter id={`${prefix}auraBlur`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
          <filter id={`${prefix}inkBlur`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>

          <filter id={`${prefix}liquid`} x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves="2" seed="3">
              <animate
                attributeName="baseFrequency"
                dur="14s"
                values="0.010 0.016; 0.018 0.022; 0.012 0.014; 0.010 0.016"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" scale={dispScale} />
            <feGaussianBlur stdDeviation="6" />
          </filter>

          <filter id={`${prefix}liquidStem`} x="-30%" y="-30%" width="160%" height="160%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02 0.008" numOctaves="2" seed="7">
              <animate
                attributeName="baseFrequency"
                dur="11s"
                values="0.018 0.006; 0.028 0.012; 0.020 0.008; 0.018 0.006"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" scale={stemDisp} />
            <feGaussianBlur stdDeviation="1.4" />
          </filter>

          <LotusSymbol symId={symA} palette={palette} stemVariant="a" prefix={prefix} />
          <LotusSymbol symId={symB} palette={palette} stemVariant="b" prefix={prefix} />
        </defs>

        {ARRANGEMENT.map((L, i) => {
          const useIdRef = L.sym === 2 ? symB : symA;
          const breatheClass =
            i % 3 === 1 ? 'lotus-bg-breathe lotus-bg-breathe-2' : i % 3 === 2 ? 'lotus-bg-breathe lotus-bg-breathe-3' : 'lotus-bg-breathe';
          return (
            <g key={`${L.x}-${L.y}`} transform={`translate(${L.x}, ${L.y}) scale(${L.s})`}>
              <g className={`lotus-bg-lotus lotus-bg-lotus-${L.orbit}`}>
                <g className={breatheClass} style={{ transformOrigin: '700px 215px' }}>
                  <use href={`#${useIdRef}`} x="-700" y="-215" />
                </g>
              </g>
            </g>
          );
        })}

        <g>
          {[
            [200, 80, 2.4],
            [780, 500, 2.2],
            [1240, 800, 1.5],
            [650, 460, 1.1],
            [980, 380, 1.4],
          ].map(([x, y, r], i) => (
            <circle
              key={`p-${i}`}
              className="lotus-bg-particle"
              cx={x}
              cy={y}
              r={r}
              fill={i % 2 ? palette.aura : palette.petalA[2]}
              opacity={0.32 + (i % 3) * 0.07}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
