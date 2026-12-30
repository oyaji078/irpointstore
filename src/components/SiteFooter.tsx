import { Link } from 'react-router-dom';
import { useContact } from '../context/ContactContext';

export function SiteFooter() {
  const { siteConfig } = useContact();

  return (
    <footer className="site-footer">
      <div className="shell site-footer__inner">
        <Link to="/" className="site-header__brand">
          <span className="site-header__monogram" aria-hidden="true">
            IR
          </span>
          <span>IRPoint</span>
        </Link>

        <small className="site-footer__copy">
          © {new Date().getFullYear()} IRPoint Ecosystem
        </small>

        <div className="site-footer__links">
          {siteConfig.brands.map((brand) => (
            <Link key={brand.id} to={brand.path}>
              {brand.name}
            </Link>
          ))}
          <Link to="/peta-situs">Peta Situs</Link>
        </div>
      </div>
    </footer>
  );
}
