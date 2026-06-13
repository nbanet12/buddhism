import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFooter } from '../cms/hooks';
import { FOOTER_DIRECTIONS_LABEL } from '../data/directions-map';
import { DirectionsModal } from './DirectionsModal';
import { DboaLogo } from './DboaLogo';

export function SiteFooter() {
  const footer = useFooter();
  const [directionsOpen, setDirectionsOpen] = useState(false);

  return (
    <footer className="site-footer">
      <div className="site-footer-brand">
        <DboaLogo className="site-footer-logo" />
        <span className="mono site-footer-en">{footer.nameEn}</span>
        <h2 className="site-footer-title">
          <span className="site-footer-entity">{footer.nameLine1}</span>
          <span className="site-footer-org">{footer.nameLine2}</span>
        </h2>
      </div>

      <div className="site-footer-info">
        <div>
          <p>{footer.address}</p>
          <p>
            {footer.phone} · 이메일 {footer.email}
          </p>
        </div>
        <div>
          <p>{footer.registration}</p>
          <p>
            설립 {footer.foundedYear}년 · {footer.legalStatus} · Copyright {new Date().getFullYear()}{' '}
            {footer.abbr}
          </p>
        </div>
      </div>

      <nav className="site-footer-links" aria-label="푸터 링크">
        {footer.links.map((link) =>
          link.path ? (
            <Link key={link.label} to={link.path}>
              {link.label}
            </Link>
          ) : (
            <button
              key={link.label}
              type="button"
              onClick={() => {
                if (link.label === FOOTER_DIRECTIONS_LABEL) setDirectionsOpen(true);
              }}
            >
              {link.label}
            </button>
          ),
        )}
      </nav>

      <DirectionsModal
        open={directionsOpen}
        onClose={() => setDirectionsOpen(false)}
        address={footer.address}
      />
    </footer>
  );
}
