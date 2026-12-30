import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useContact } from '../context/ContactContext';
import type { BrandId } from '../data/brands';
import { BusinessWizard } from './BusinessWizard';

export function SiteHeader() {
  const { pathname } = useLocation();
  const { siteConfig } = useContact();
  const activeBrand: BrandId | undefined = siteConfig.brands.find((b) => b.path === pathname)?.id;
  const isKnownPublicRoute =
    pathname === '/' ||
    pathname === '/peta-situs' ||
    pathname === '/sitemap' ||
    Boolean(activeBrand);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
    };
  }, [pathname]);

  if (!isKnownPublicRoute) {
    return null;
  }

  return (
    <header className={scrolled ? 'site-header site-header--scrolled' : 'site-header'}>
      <div className="shell site-header__inner">
        <Link to="/" className="site-header__brand">
          <span className="site-header__monogram" aria-hidden="true">
            IR
          </span>
          <span>IRPoint</span>
        </Link>

        <div className="site-header__center">
          <BusinessWizard active={activeBrand} />
        </div>

        <div className="site-header__actions">
          <a className="btn btn--primary btn--sm" href="#kontak">
            Hubungi Kami
          </a>
        </div>
      </div>

      <div className="site-header__mobile-bar">
        <BusinessWizard active={activeBrand} />
      </div>
    </header>
  );
}
