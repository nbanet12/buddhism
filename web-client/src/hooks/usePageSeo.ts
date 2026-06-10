import { useEffect } from 'react';
import { DBOA_ORG } from '../data/dboa';
import { absoluteUrl, seoForPathname, type SeoMeta } from '../lib/seo';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  if (!content) return;
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  if (!href) return;
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function applyPageSeo(meta: SeoMeta) {
  document.title = meta.title;

  upsertMeta('name', 'description', meta.description);
  upsertMeta('name', 'robots', meta.noindex ? 'noindex, nofollow' : 'index, follow');

  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('property', 'og:site_name', DBOA_ORG.nameKo);
  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:locale', 'ko_KR');
  upsertMeta('property', 'og:url', absoluteUrl(meta.path));

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', meta.title);
  upsertMeta('name', 'twitter:description', meta.description);

  upsertLink('canonical', absoluteUrl(meta.path));
}

export function usePageSeo(pathname: string) {
  useEffect(() => {
    applyPageSeo(seoForPathname(pathname));
  }, [pathname]);
}
