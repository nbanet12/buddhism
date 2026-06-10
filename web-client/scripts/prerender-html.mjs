/**
 * Vite 빌드 후 SEO 대상 경로별 정적 HTML 생성 (Puppeteer 없이 head + 스니펫 주입).
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const distDir = join(__dirname, '../dist');

const SITE_NAME = '대한불교종단총연합회';
const SITE_ORIGIN = (process.env.VITE_SITE_URL || '').replace(/\/+$/, '');

const PAGES = [
  {
    path: '/',
    title: SITE_NAME,
    description:
      '대한불교종단총연합회(DBOA) 공식 안내. 설립 1984년, 등록 회원단체 184개. 종단 간 화합, 불교문화·교육·국제교류, 사회공헌과 회원단체 현황을 제공합니다.',
    heading: '하나의 법향, 다양한 길',
    body: '1984년 설립 이후 전국 등록 회원단체 184개가 함께, 한국 불교의 전통과 미래를 이어 가고 있습니다.',
  },
  {
    path: '/press',
    title: `뉴스 | ${SITE_NAME}`,
    description: '불교일보 등에서 수집한 연합회·종단 관련 보도 기사를 모아 확인할 수 있습니다.',
    heading: '뉴스',
    body: '스크랩한 불교일보 기사를 모아 연합회·종단 소식을 확인할 수 있습니다.',
  },
  {
    path: '/members',
    title: `회원단체 현황 | ${SITE_NAME}`,
    description:
      '등록 회원단체 184개 현황. 전국 184개 불교 종단·단체의 명칭, 대표, 소재지를 검색·열람할 수 있습니다.',
    heading: '회원단체 현황',
    body: '등록 명단 기준 전국 184개 불교 종단·문화단체가 참여합니다.',
  },
  {
    path: '/training',
    title: `교육 및 수련 | ${SITE_NAME}`,
    description:
      '불교교육 강좌, 문화·포교 사업, 법계 과정 안내. 사교교원 대법당 정규 강좌와 연합 교육·문화 행사.',
    heading: '교육 및 수련',
    body: '배움으로 이어지는 수행과 지혜 — 불교교육 강좌, 문화·포교 사업, 법계 과정을 안내합니다.',
  },
  {
    path: '/civil',
    title: `민원 접수 | ${SITE_NAME}`,
    description: '대한불교종단총연합회 민원·문의 접수. 행정, 회원단체, 교육·수련 관련 문의를 남길 수 있습니다.',
    heading: '민원 접수',
    body: '행정·회원단체·교육·수련 관련 문의를 접수합니다. 중부본회 경기도 안성시 일죽면 주래본죽로 315-17.',
  },
  {
    path: '/join',
    title: `회원 종단 가입 안내 | ${SITE_NAME}`,
    description:
      '대한불교종단총연합회 회원 종단 가입 안내. 가입 취지, 입회신청서·회비 납부 절차, 회원 직함 제도와 문의 방법을 안내합니다.',
    heading: '회원 종단 가입 안내',
    body: '입회신청서 작성, 회비(협찬·자율보시금) 납부, 사무국 등록 확인 절차로 가입이 진행됩니다.',
  },
  {
    path: '/support',
    title: `후원안내 | ${SITE_NAME}`,
    description:
      '대한불교종단총연합회 후원·협찬 안내. 문화 교류, 공동 행사, 사회공헌, 교육·포교 사업에 참여할 수 있습니다.',
    heading: '후원과 협찬 안내',
    body: '후원과 협찬은 문화 교류, 공동 행사, 사회공헌, 다음 세대와의 소통 사업에 사용됩니다.',
  },
];

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function upsertMeta(html, attr, key, content) {
  const re = new RegExp(`<meta ${attr}="${key}"[^>]*>`, 'i');
  const tag = `<meta ${attr}="${key}" content="${escapeHtml(content)}" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

function buildHtml(template, page) {
  const canonical = SITE_ORIGIN ? `${SITE_ORIGIN}${page.path}` : page.path;
  let html = template;

  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(page.title)}</title>`);
  html = upsertMeta(html, 'name', 'description', page.description);
  html = upsertMeta(html, 'name', 'robots', 'index, follow');
  html = upsertMeta(html, 'property', 'og:title', page.title);
  html = upsertMeta(html, 'property', 'og:description', page.description);
  html = upsertMeta(html, 'property', 'og:url', canonical);
  html = upsertMeta(html, 'name', 'twitter:title', page.title);
  html = upsertMeta(html, 'name', 'twitter:description', page.description);

  if (/<link rel="canonical"[^>]*>/i.test(html)) {
    html = html.replace(/<link rel="canonical"[^>]*>/i, `<link rel="canonical" href="${escapeHtml(canonical)}" />`);
  } else {
    html = html.replace('</head>', `    <link rel="canonical" href="${escapeHtml(canonical)}" />\n  </head>`);
  }

  const snippet = [
    '<div id="seo-prerender" aria-hidden="true" style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0">',
    `<h1>${escapeHtml(page.heading)}</h1>`,
    `<p>${escapeHtml(page.body)}</p>`,
    '</div>',
  ].join('\n    ');

  html = html.replace('<div id="root"></div>', `${snippet}\n    <div id="root"></div>`);
  return html;
}

const template = readFileSync(join(distDir, 'index.html'), 'utf8');

for (const page of PAGES) {
  const html = buildHtml(template, page);
  if (page.path === '/') {
    writeFileSync(join(distDir, 'index.html'), html);
    continue;
  }
  const outDir = join(distDir, page.path.slice(1));
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, 'index.html'), html);
}

console.log(`[prerender] ${PAGES.length} routes → dist/`);
