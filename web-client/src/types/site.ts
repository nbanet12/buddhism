import type { ComponentType } from 'react';

export interface SectionMeta {
  id: string;
  label: string;
  num: string;
}

export interface TweakConfig {
  theme: 'dark' | 'light';
  background: string;
  accent: string;
  accentText: 'black' | 'white';
  trackHeight: number;
  tiltIntensity: number;
  blurMax: number;
  scaleMin: number;
  showProgress: boolean;
  showTopbar: boolean;
  showHint: boolean;
  /** SVG 연꽃 배경 레이어 */
  showLotusBg: boolean;
  /** 개발 서버에서만: 좌하단 스크롤 진행 HUD */
  showScrollHud: boolean;
}

export type SceneComponent = ComponentType;
