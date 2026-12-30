import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useContact } from '../context/ContactContext';

function formatWhatsAppUrl(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, '');
  return `https://wa.me/${digits}`;
}

function formatTelegramUrl(raw: string): string {
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
  return `https://t.me/${raw.replace(/^@/, '')}`;
}

function formatInstagramUrl(raw: string): string {
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
  return `https://instagram.com/${raw.replace(/^@/, '')}`;
}

function formatTikTokUrl(raw: string): string {
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
  const handle = raw.replace(/^@/, '');
  return `https://tiktok.com/@${handle}`;
}

function formatShortHost(raw: string): string {
  try {
    return new URL(raw).hostname.replace(/^www\./, '');
  } catch {
    return raw;
  }
}

export function FloatingContact() {
  const { pathname } = useLocation();
  const { siteConfig, resolveContact } = useContact();
  const [open, setOpen] = useState(false);

  const activeBrand = siteConfig.brands.find(
    (b) => b.path === pathname || pathname === `/${b.id}`
  );
  const isKnownPublicRoute =
    pathname === '/' ||
    pathname === '/peta-situs' ||
    pathname === '/sitemap' ||
    Boolean(activeBrand);

  const [selectedUnit, setSelectedUnit] = useState<string>(activeBrand?.id ?? 'main');

  useEffect(() => {
    setSelectedUnit(activeBrand?.id ?? 'main');
  }, [activeBrand?.id, pathname]);

  if (!isKnownPublicRoute) {
    return null;
  }

  const effectiveUnit =
    siteConfig.contactMode === 'shared' ? 'main' : selectedUnit;
  const contact = resolveContact(effectiveUnit === 'main' ? undefined : effectiveUnit);
  const selectedBrand = siteConfig.brands.find((b) => b.id === effectiveUnit);
  const unitLabel =
    effectiveUnit === 'main' ? 'IRPoint Hub' : (selectedBrand?.name ?? 'IRPoint Hub');

  return (
    <div className="floating-contact" data-open={open ? 'true' : 'false'}>
      {open && (
        <div
          className="floating-contact__panel"
          role="dialog"
          aria-label={`Hubungi ${unitLabel}`}
        >
          <div className="floating-contact__head">
            <div>
              <span className="floating-contact__eyebrow">Hubungi Kami</span>
              <strong className="floating-contact__title">{unitLabel}</strong>
            </div>
            <button
              type="button"
              className="floating-contact__close"
              onClick={() => setOpen(false)}
              aria-label="Tutup menu kontak"
            >
              ×
            </button>
          </div>

          {siteConfig.contactMode === 'per-unit' && (
            <div className="floating-contact__units" role="tablist" aria-label="Pilih lini usaha">
              <button
                type="button"
                role="tab"
                aria-selected={effectiveUnit === 'main'}
                className={
                  effectiveUnit === 'main'
                    ? 'floating-contact__unit floating-contact__unit--active'
                    : 'floating-contact__unit'
                }
                onClick={() => setSelectedUnit('main')}
              >
                Utama
              </button>
              {siteConfig.brands.map((brand) => (
                <button
                  key={brand.id}
                  type="button"
                  role="tab"
                  aria-selected={effectiveUnit === brand.id}
                  className={
                    effectiveUnit === brand.id
                      ? 'floating-contact__unit floating-contact__unit--active'
                      : 'floating-contact__unit'
                  }
                  onClick={() => setSelectedUnit(brand.id)}
                >
                  {brand.name}
                </button>
              ))}
            </div>
          )}

          <div className="floating-contact__list">
            {contact.whatsapp && (
              <a
                href={formatWhatsAppUrl(contact.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="floating-contact__item floating-contact__item--wa"
              >
                <span className="floating-contact__badge">WA</span>
                <span className="floating-contact__meta">
                  <strong>WhatsApp</strong>
                  <small>{contact.whatsapp}</small>
                </span>
              </a>
            )}

            {contact.telegram && (
              <a
                href={formatTelegramUrl(contact.telegram)}
                target="_blank"
                rel="noopener noreferrer"
                className="floating-contact__item floating-contact__item--tg"
              >
                <span className="floating-contact__badge">TG</span>
                <span className="floating-contact__meta">
                  <strong>Telegram</strong>
                  <small>{contact.telegram}</small>
                </span>
              </a>
            )}

            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="floating-contact__item floating-contact__item--mail"
              >
                <span className="floating-contact__badge">@</span>
                <span className="floating-contact__meta">
                  <strong>Email</strong>
                  <small>{contact.email}</small>
                </span>
              </a>
            )}

            {contact.instagram && (
              <a
                href={formatInstagramUrl(contact.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                className="floating-contact__item floating-contact__item--ig"
              >
                <span className="floating-contact__badge">IG</span>
                <span className="floating-contact__meta">
                  <strong>Instagram</strong>
                  <small>{contact.instagram}</small>
                </span>
              </a>
            )}

            {contact.tiktok && (
              <a
                href={formatTikTokUrl(contact.tiktok)}
                target="_blank"
                rel="noopener noreferrer"
                className="floating-contact__item floating-contact__item--tt"
              >
                <span className="floating-contact__badge">TT</span>
                <span className="floating-contact__meta">
                  <strong>TikTok</strong>
                  <small>{contact.tiktok}</small>
                </span>
              </a>
            )}

            {contact.socialUrl && (
              <a
                href={contact.socialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="floating-contact__item floating-contact__item--web"
              >
                <span className="floating-contact__badge">↗</span>
                <span className="floating-contact__meta">
                  <strong>Sosial Media</strong>
                  <small>{formatShortHost(contact.socialUrl)}</small>
                </span>
              </a>
            )}

            <a
              href="#kontak"
              onClick={() => setOpen(false)}
              className="floating-contact__item floating-contact__item--form"
            >
              <span className="floating-contact__badge">✉</span>
              <span className="floating-contact__meta">
                <strong>Kirim Pesan</strong>
                <small>Formulir kontak langsung</small>
              </span>
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        className="floating-contact__trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Tutup tombol hubungi' : 'Buka tombol hubungi'}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M20.5 11.5C20.5 16.1944 16.6944 20 12 20C10.5063 20 9.10234 19.6148 7.88205 18.9384L3.5 20L4.63398 15.7924C3.91367 14.5305 3.5 13.0653 3.5 11.5C3.5 6.80558 7.30558 3 12 3C16.6944 3 20.5 6.80558 20.5 11.5Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.2 9.4C9.45 8.9 9.75 8.9 10.02 8.9C10.22 8.9 10.42 8.92 10.6 9.32C10.8 9.78 11.24 10.86 11.3 10.98C11.36 11.1 11.4 11.24 11.32 11.38C11.24 11.52 11.18 11.62 11.06 11.76C10.94 11.9 10.8 12.06 10.7 12.18C10.58 12.3 10.46 12.44 10.6 12.68C10.74 12.92 11.22 13.68 11.92 14.3C12.82 15.1 13.56 15.36 13.82 15.48C14.08 15.6 14.22 15.58 14.38 15.4C14.54 15.22 15.02 14.66 15.2 14.4C15.38 14.14 15.56 14.18 15.8 14.28C16.04 14.38 17.32 15 17.58 15.12C17.84 15.24 18.02 15.3 18.08 15.4C18.14 15.5 18.14 16 17.92 16.58C17.7 17.16 16.66 17.7 16.16 17.76C15.68 17.82 15.08 17.84 14.42 17.64C14.02 17.52 13.5 17.34 12.84 17.06C10.04 15.86 8.22 13.02 8.08 12.82C7.94 12.62 6.94 11.3 6.94 9.94C6.94 8.58 7.64 7.92 7.9 7.64C8.16 7.36 8.46 7.3 8.64 7.3C8.82 7.3 9 7.3 9.16 7.32"
            fill="currentColor"
          />
        </svg>
        <span className="floating-contact__trigger-label">Hubungi</span>
      </button>
    </div>
  );
}
