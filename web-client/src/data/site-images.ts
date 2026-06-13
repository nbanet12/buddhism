/**
 * 사이트 이미지 레지스트리.
 * `src/assets/contents` 실사 일러스트를 슬롯에 연결합니다.
 */
import imgB1 from '../assets/contents/b_1.png';
import imgB2 from '../assets/contents/b_2.png';
import imgB3 from '../assets/contents/b_3.png';
import imgB4 from '../assets/contents/b_4.png';
import imgB5 from '../assets/contents/b_5.png';
import imgB6 from '../assets/contents/b_6.png';
import imgB7 from '../assets/contents/b_7.png';
import imgB8 from '../assets/contents/b_8.png';
import imgB9 from '../assets/contents/b_9.png';
import imgB10 from '../assets/contents/b_10.png';
import imgB11 from '../assets/contents/b_11.png';
import imgB12 from '../assets/contents/b_12.png';
import imgB13 from '../assets/contents/b_13.png';
import fallbackCertificate from '../assets/image/placeholders/certificate.svg';
import fallbackCommunity from '../assets/image/placeholders/community.svg';
import fallbackCulture from '../assets/image/placeholders/culture.svg';
import fallbackHero from '../assets/image/placeholders/hero.svg';
import fallbackTemple from '../assets/image/placeholders/temple.svg';
import fallbackWelfare from '../assets/image/placeholders/welfare.svg';
import type { SiteImageOverride } from '../cms/types';

export type SiteImageId =
  | 'hero.cover'
  | 'history.temple'
  | 'values.harmony'
  | 'values.share'
  | 'values.practice'
  | 'values.heritage'
  | 'initiative.culture'
  | 'initiative.global'
  | 'initiative.media'
  | 'vision.exchange'
  | 'vision.mini'
  | 'welfare.campaign'
  | 'culture.week'
  | 'culture.meditation'
  | 'culture.archive'
  | 'history.congress'
  | 'history.unification'
  | 'history.legal'
  | 'history.future'
  | 'foundation.detail'
  | 'certificate.seon'
  | 'certificate.jung'
  | 'certificate.dae'
  | 'certificate.seung'
  | 'certificate.jong'
  | 'page.members'
  | 'page.training'
  | 'page.press'
  | 'page.civil'
  | 'page.support'
  | 'page.join'
  | 'page.news'
  | 'page.administration'
  | 'training.act-1'
  | 'training.act-2'
  | 'training.act-3'
  | 'training.act-4';

export interface SiteImageEntry {
  alt: string;
  src?: string;
  fallback: string;
}

export const SITE_IMAGES: Record<SiteImageId, SiteImageEntry> = {
  'hero.cover': { alt: '연합회 소개 — 불교 수행과 연대', src: imgB2, fallback: fallbackHero },
  'history.temple': { alt: '전통 사찰과 도량', src: imgB13, fallback: fallbackTemple },
  'values.harmony': { alt: '종단 간 화합과 연대', src: imgB4, fallback: fallbackCommunity },
  'values.share': { alt: '문화·교육 콘텐츠 공유', src: imgB1, fallback: fallbackCulture },
  'values.practice': { alt: '사회공헌과 자비 실천', src: imgB6, fallback: fallbackWelfare },
  'values.heritage': { alt: '불교문화 계승과 전통', src: imgB3, fallback: fallbackTemple },
  'initiative.culture': { alt: '불교문화주간과 대중 행사', src: imgB11, fallback: fallbackCulture },
  'initiative.global': { alt: '글로벌 불교 교류와 포럼', src: imgB3, fallback: fallbackCommunity },
  'initiative.media': { alt: '디지털 포교와 미디어', src: imgB8, fallback: fallbackCulture },
  'vision.exchange': { alt: '한국불교 문화 교류와 공동 법회', src: imgB2, fallback: fallbackHero },
  'vision.mini': { alt: '연대와 조화', src: imgB7, fallback: fallbackCommunity },
  'welfare.campaign': { alt: '사회 공헌과 자비·평화 캠페인', src: imgB5, fallback: fallbackWelfare },
  'culture.week': { alt: '불교문화주간 행사', src: imgB12, fallback: fallbackCulture },
  'culture.meditation': { alt: '청년명상대회', src: imgB9, fallback: fallbackHero },
  'culture.archive': { alt: '사찰문화 아카이브', src: imgB13, fallback: fallbackTemple },
  'history.congress': { alt: '제18차 세계불교도대회', src: imgB1, fallback: fallbackHero },
  'history.unification': { alt: '대한불교종단총연합회 개칭', src: imgB4, fallback: fallbackCommunity },
  'history.legal': { alt: '비영리 사단법인 등록', src: imgB13, fallback: fallbackTemple },
  'history.future': { alt: '글로벌 불교문화 플랫폼 비전', src: imgB2, fallback: fallbackCulture },
  'foundation.detail': { alt: '세계불교연맹복지재단 주요 사업', src: imgB5, fallback: fallbackWelfare },
  'certificate.seon': { alt: '선법 수료 증서', src: imgB9, fallback: fallbackCertificate },
  'certificate.jung': { alt: '중법 수료 증서', src: imgB10, fallback: fallbackCertificate },
  'certificate.dae': { alt: '대법 수료 증서', src: imgB11, fallback: fallbackCertificate },
  'certificate.seung': { alt: '승법 수료 증서', src: imgB12, fallback: fallbackCertificate },
  'certificate.jong': { alt: '종사 수료 증서', src: imgB8, fallback: fallbackCertificate },
  'page.members': { alt: '전국 회원단체 연합', src: imgB4, fallback: fallbackCommunity },
  'page.training': { alt: '교육 및 수련', src: imgB9, fallback: fallbackCulture },
  'page.press': { alt: '연합회 뉴스', src: imgB1, fallback: fallbackCulture },
  'page.civil': { alt: '민원 접수', src: imgB10, fallback: fallbackCommunity },
  'page.support': { alt: '후원과 협찬', src: imgB5, fallback: fallbackWelfare },
  'page.join': { alt: '회원 종단 가입 안내', src: imgB7, fallback: fallbackCommunity },
  'page.news': { alt: '공지사항', src: imgB8, fallback: fallbackCulture },
  'page.administration': { alt: '종무 행정', src: imgB13, fallback: fallbackTemple },
  'training.act-1': { alt: '국제문화교류 행사', src: imgB12, fallback: fallbackCulture },
  'training.act-2': { alt: '전통문화 체험 실습 교육', src: imgB9, fallback: fallbackCulture },
  'training.act-3': { alt: '불교교육 강좌 운영', src: imgB11, fallback: fallbackCulture },
  'training.act-4': { alt: '법사 전법·찬불가 행사', src: imgB6, fallback: fallbackCulture },
};

export function resolveSiteImageEntry(
  id: SiteImageId,
  overrides?: Partial<Record<SiteImageId, SiteImageOverride>>,
): { src: string; alt: string } {
  const entry = SITE_IMAGES[id];
  const override = overrides?.[id];
  if (override) {
    return { src: override.src ?? entry.src ?? entry.fallback, alt: override.alt || entry.alt };
  }
  return { src: entry.src ?? entry.fallback, alt: entry.alt };
}

/** @deprecated store 경유는 ImageSlot·resolveSiteImageFromStore 사용 */
export function resolveSiteImage(id: SiteImageId): { src: string; alt: string } {
  try {
    const raw = localStorage.getItem('interactive.cms.v1');
    if (raw) {
      const snap = JSON.parse(raw) as { siteImages?: Partial<Record<SiteImageId, SiteImageOverride>> };
      if (snap.siteImages) {
        return resolveSiteImageEntry(id, snap.siteImages);
      }
    }
  } catch {
    /* ignore */
  }
  return resolveSiteImageEntry(id);
}

export function trainingActivitySiteImageId(key: string): SiteImageId | null {
  const map: Record<string, SiteImageId> = {
    'act-1': 'training.act-1',
    'act-2': 'training.act-2',
    'act-3': 'training.act-3',
    'act-4': 'training.act-4',
  };
  return map[key] ?? null;
}
