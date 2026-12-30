import { Link } from 'react-router-dom';
import { useContact } from '../context/ContactContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function SitemapPage() {
  const { siteConfig } = useContact();

  useDocumentMeta({
    title: 'Peta Situs — IRPoint Store',
    description:
      'Daftar lengkap halaman publik ekosistem IRPoint Store, Sikuota, dan IRPoint Works.',
    path: '/peta-situs',
    themeColor: '#0c342c',
  });

  return (
    <main className="section shell" style={{ paddingTop: 120 }}>
      <p className="eyebrow">IRPOINT / PETA SITUS</p>
      <h1 style={{ fontSize: 'clamp(34px, 4.5vw, 56px)', margin: '12px 0 16px' }}>
        Peta Situs
      </h1>
      <p style={{ color: 'var(--text-secondary)', maxWidth: 560, marginBottom: 36 }}>
        Navigasi seluruh halaman publik ekosistem IRPoint Store, unit usaha, dan dokumen indeks.
      </p>

      <div className="ecosystem-grid">
        <article className="brand-card" style={{ minHeight: 240 }}>
          <div className="brand-card__body">
            <p className="brand-card__kicker">UTAMA</p>
            <h2 className="brand-card__title" style={{ fontSize: 24 }}>
              Beranda &amp; Kontak
            </h2>
            <p className="brand-card__desc">
              Halaman utama ekosistem digital IRPoint beserta informasi kontak langsung.
            </p>
            <div style={{ display: 'grid', gap: 10, marginTop: 'auto' }}>
              <Link to="/" className="brand-card__link">
                Beranda (/) →
              </Link>
              <a href="/#usaha" className="brand-card__link">
                Lini Usaha →
              </a>
              <a href="/#kontak" className="brand-card__link">
                Hubungi Kami →
              </a>
            </div>
          </div>
        </article>

        <article className="brand-card" style={{ minHeight: 240 }}>
          <div className="brand-card__body">
            <p className="brand-card__kicker">LINI USAHA</p>
            <h2 className="brand-card__title" style={{ fontSize: 24 }}>
              Unit Bisnis
            </h2>
            <p className="brand-card__desc">
              Halaman resmi masing-masing bidang usaha di bawah naungan IRPoint.
            </p>
            <div style={{ display: 'grid', gap: 10, marginTop: 'auto' }}>
              {siteConfig.brands.map((brand) => (
                <Link key={brand.id} to={brand.path} className="brand-card__link">
                  {brand.name} ({brand.path}) →
                </Link>
              ))}
            </div>
          </div>
        </article>

        <article className="brand-card" style={{ minHeight: 240 }}>
          <div className="brand-card__body">
            <p className="brand-card__kicker">INDEKS &amp; MESIN PENCARI</p>
            <h2 className="brand-card__title" style={{ fontSize: 24 }}>
              Dokumen SEO / GEO
            </h2>
            <p className="brand-card__desc">
              Berkas standar untuk perayapan mesin pencari dan asisten AI.
            </p>
            <div style={{ display: 'grid', gap: 10, marginTop: 'auto' }}>
              <a href="/sitemap.xml" className="brand-card__link">
                XML Sitemap (/sitemap.xml) →
              </a>
              <a href="/robots.txt" className="brand-card__link">
                Robots (/robots.txt) →
              </a>
              <a href="/llms.txt" className="brand-card__link">
                GEO Info (/llms.txt) →
              </a>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
