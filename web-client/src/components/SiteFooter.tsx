import { DboaLogo } from './DboaLogo';
import { DBOA_FOOTER, DBOA_ORG } from '../data/dboa';

export function SiteFooter() {
  const links = ['개인정보처리방침', '이용약관', '이메일무단수집거부', '오시는 길'];

  return (
    <footer className="site-footer">
      <div className="site-footer-brand">
        <DboaLogo className="site-footer-logo" />
        <span className="mono site-footer-en">{DBOA_ORG.nameEn}</span>
        <h2 className="site-footer-title">
          <span className="site-footer-entity">{DBOA_ORG.nameKo.slice(0, 4)}</span>
          <span className="site-footer-org">{DBOA_ORG.nameKo.slice(4)}</span>
        </h2>
      </div>

      <div className="site-footer-info">
        <div>
          <span className="mono">Office</span>
          <p>{DBOA_FOOTER.address}</p>
          <p>
            {DBOA_FOOTER.phone} · 이메일 {DBOA_FOOTER.email}
          </p>
        </div>
        <div>
          <span className="mono">Registration</span>
          <p>{DBOA_FOOTER.registration}</p>
          <p>
            설립 {DBOA_ORG.founded}년 · {DBOA_ORG.legalStatus} · Copyright {new Date().getFullYear()}{' '}
            {DBOA_ORG.abbr}
          </p>
        </div>
      </div>

      <nav className="site-footer-links" aria-label="푸터 링크">
        {links.map((link) => (
          <button key={link} type="button">
            {link}
          </button>
        ))}
      </nav>
    </footer>
  );
}
