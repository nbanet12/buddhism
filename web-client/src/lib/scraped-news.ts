import { publicGetJson } from './apiBase';

export type ScrapedNewsSummary = {
  id: string;
  /** 게재일 오름차순 기준 번호 (가장 오래된 기사 = 1) */
  displayNo: number;
  source: string;
  sourceIdxno: number;
  url: string;
  title: string;
  subheading: string | null;
  description: string | null;
  authorName: string | null;
  publishedAt: string | null;
  thumbnailUrl: string | null;
};

export type ScrapedNewsImage = {
  url: string;
  role: string | null;
  alt: string | null;
  sortOrder: number;
};

export type ScrapedNewsDetail = ScrapedNewsSummary & {
  canonicalUrl: string | null;
  categoryClassification: string | null;
  categorySection: string | null;
  categoryBreadcrumb: string | null;
  authorEmail: string | null;
  updatedAt: string | null;
  commentCount: number | null;
  bodyHtml: string | null;
  bodyText: string | null;
  images: ScrapedNewsImage[];
};

export type ScrapedNewsListResult = {
  items: ScrapedNewsSummary[];
  page: number;
  size: number;
  total: number;
};

export const PRESS_PAGE_SIZE = 20;
/** 원문 기사 본문 열 너비(px) */
export const PRESS_ARTICLE_CONTENT_WIDTH = 850;

const LOGO_IMG_RE = /snslogo|\/image\/logo\//i;

function isLogoOrDecorativeImg(src: string, widthAttr: string | null, heightAttr: string | null): boolean {
  if (LOGO_IMG_RE.test(src)) return true;
  const w = Number.parseInt(widthAttr ?? '', 10);
  const h = Number.parseInt(heightAttr ?? '', 10);
  if ((Number.isFinite(w) && w > 0 && w <= 120) || (Number.isFinite(h) && h > 0 && h <= 120)) return true;
  return false;
}

function stripBulkyoilboAnchorsHtml(input: string): string {
  return input.replace(/<a\b([^>]*?)href=["']([^"']*)["']([^>]*)>([\s\S]*?)<\/a>/gi, (full, _pre, href, _post, inner) =>
    /bulkyoilbo/i.test(href) ? inner : full,
  );
}

function stripPresentationAttrsHtml(input: string): string {
  return input
    .replace(/\sstyle="[^"]*"/gi, '')
    .replace(/\sstyle='[^']*'/gi, '')
    .replace(/<img\b([^>]*)\ssrc=["']([^"']*(?:snslogo|\/image\/logo\/)[^"']*)["']([^>]*)>/gi, '');
}

/** 본문 HTML 정리: 외부 링크·로고 제거, 인라인 스타일 제거, 이미지 lazy·확대용 클래스 부여 */
export function sanitizePressBodyHtml(html: string | null | undefined): string {
  if (!html) return '';

  if (typeof DOMParser === 'undefined') {
    return stripPresentationAttrsHtml(stripBulkyoilboAnchorsHtml(html));
  }

  const doc = new DOMParser().parseFromString(html, 'text/html');
  const root = doc.body;

  root.querySelectorAll('script, style').forEach((node) => node.remove());

  root.querySelectorAll('font').forEach((font) => {
    const span = doc.createElement('span');
    span.innerHTML = font.innerHTML;
    font.replaceWith(span);
  });

  root.querySelectorAll('*').forEach((el) => {
    el.removeAttribute('style');
    el.removeAttribute('face');
    el.removeAttribute('size');
    el.removeAttribute('align');
  });

  root.querySelectorAll('a[href]').forEach((anchor) => {
    const href = anchor.getAttribute('href') ?? '';
    if (/bulkyoilbo/i.test(href)) {
      const replacement = doc.createElement('span');
      replacement.innerHTML = anchor.innerHTML;
      anchor.replaceWith(replacement);
    }
  });

  root.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src') ?? '';
    if (isLogoOrDecorativeImg(src, img.getAttribute('width'), img.getAttribute('height'))) {
      const figure = img.closest('figure');
      const wrapper = img.closest('div');
      img.remove();
      if (figure && !figure.querySelector('img')) figure.remove();
      else if (wrapper && wrapper !== root && !wrapper.textContent?.trim() && !wrapper.querySelector('img')) {
        wrapper.remove();
      }
      return;
    }

    img.classList.add('press-body-img');
    img.setAttribute('loading', 'lazy');
    img.setAttribute('decoding', 'async');
    if (!img.getAttribute('alt')) img.setAttribute('alt', '');

    const figure = img.closest('figure');
    if (figure) {
      figure.classList.add('press-body-figure');
      figure.querySelectorAll('figcaption').forEach((cap) => {
        if (!cap.textContent?.trim()) cap.remove();
      });
    }
  });

  root.querySelectorAll('p').forEach((p) => {
    if (!p.textContent?.replace(/\u00a0/g, ' ').trim() && !p.querySelector('img')) {
      p.remove();
    }
  });

  return root.innerHTML;
}

export async function fetchScrapedNewsList(page: number, size = PRESS_PAGE_SIZE, q?: string): Promise<ScrapedNewsListResult> {
  const params = new URLSearchParams({
    page: String(page),
    size: String(size),
  });
  const query = q?.trim();
  if (query) params.set('search', query);
  return publicGetJson<ScrapedNewsListResult>(`/api/public/scraped-news?${params}`);
}

export async function fetchScrapedNewsArticle(displayNo: number): Promise<ScrapedNewsDetail> {
  return publicGetJson<ScrapedNewsDetail>(`/api/public/scraped-news/${displayNo}`);
}

export function findDisplayNoBySourceIdxno(
  items: ScrapedNewsSummary[],
  sourceIdxno: number,
): number | null {
  const row = items.find((item) => item.sourceIdxno === sourceIdxno);
  return row?.displayNo ?? null;
}

export function formatPressDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}
