import React, { useState } from 'react';
import { useContact } from '../context/ContactContext';
import type { BrandId, DioramaTheme } from '../data/brands';

interface ContactSectionProps {
  brandId?: BrandId;
  brandName?: string;
  dioramaTheme?: DioramaTheme;
}

export function ContactSection({ brandId, brandName, dioramaTheme }: ContactSectionProps) {
  const { resolveContact } = useContact();
  const contact = resolveContact(brandId);

  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form));
    const payload = {
      ...raw,
      message: brandName ? `[${brandName}] ${String(raw.message ?? '')}` : raw.message,
    };

    setSubmitting(true);
    setStatus('');

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Request failed');
      setStatus('Pesan berhasil dikirim.');
      form.reset();
    } catch {
      setStatus('Layanan pesan sedang tidak tersedia. Silakan gunakan kontak langsung di samping.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="kontak" className="contact-section" data-reveal>
      {dioramaTheme === 'mesir' ? (
        <img
          className="contact-section__paper-bg"
          src="/assets/papercut/themes/mesir/12_bukit_pasir_gurun_16x9.png"
          alt=""
          aria-hidden="true"
          loading="lazy"
        />
      ) : dioramaTheme === 'yunani' ? (
        <img
          className="contact-section__paper-bg"
          src="/assets/papercut/themes/yunani/11_ombak_laut_aegea_16x9.png"
          alt=""
          aria-hidden="true"
          loading="lazy"
        />
      ) : (
        <picture className="contact-section__paper-bg" aria-hidden="true">
          <source
            media="(max-width: 768px)"
            srcSet="/assets/papercut/mobile/07_kabut_depan_bawah.webp"
          />
          <img src="/assets/papercut/desktop/07_kabut_depan_bawah.webp" alt="" loading="lazy" />
        </picture>
      )}
      <div className="shell contact-section__inner">
        <div className="contact-section__info" data-reveal="slide-left">
          <p className="eyebrow">
            {brandName ? `KONTAK / ${brandName.toUpperCase()}` : '04 / KONTAK'}
          </p>
          <h2 data-reveal="mask">
            {brandName ? (
              <>
                Hubungi <em>{brandName}.</em>
              </>
            ) : (
              <>
                Mari mulai <em>percakapan.</em>
              </>
            )}
          </h2>
          <p>
            {brandName
              ? `Terhubung langsung dengan tim ${brandName} untuk layanan, pemesanan, atau konsultasi.`
              : 'Hubungi kami untuk konsultasi perangkat, layanan kuota digital, kolaborasi sistem, atau pertanyaan lain.'}
          </p>

          <div className="contact-section__links">
            {contact.whatsapp && (
              <a href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`}>
                <strong>WhatsApp {brandName ? brandName : ''}</strong>
                <span>{contact.whatsapp} ↗</span>
              </a>
            )}
            {contact.email && (
              <a href={`mailto:${contact.email}`}>
                <strong>Email {brandName ? brandName : ''}</strong>
                <span>{contact.email} ↗</span>
              </a>
            )}
            {contact.telegram && (
              <a
                href={
                  contact.telegram.startsWith('http')
                    ? contact.telegram
                    : `https://t.me/${contact.telegram.replace(/^@/, '')}`
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                <strong>Telegram {brandName ? brandName : ''}</strong>
                <span>{contact.telegram} ↗</span>
              </a>
            )}
            {contact.instagram && (
              <a
                href={
                  contact.instagram.startsWith('http')
                    ? contact.instagram
                    : `https://instagram.com/${contact.instagram.replace(/^@/, '')}`
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                <strong>Instagram {brandName ? brandName : ''}</strong>
                <span>{contact.instagram} ↗</span>
              </a>
            )}
            {contact.tiktok && (
              <a
                href={
                  contact.tiktok.startsWith('http')
                    ? contact.tiktok
                    : `https://tiktok.com/@${contact.tiktok.replace(/^@/, '')}`
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                <strong>TikTok {brandName ? brandName : ''}</strong>
                <span>{contact.tiktok} ↗</span>
              </a>
            )}
            {contact.socialUrl && (
              <a href={contact.socialUrl} target="_blank" rel="noopener noreferrer">
                <strong>Sosial Media {brandName ? brandName : ''}</strong>
                <span>
                  {(() => {
                    try {
                      return new URL(contact.socialUrl).hostname.replace(/^www\./, '');
                    } catch {
                      return contact.socialUrl;
                    }
                  })()}{' '}
                  ↗
                </span>
              </a>
            )}
          </div>
        </div>

        <form className="contact-section__form" onSubmit={handleSubmit} data-reveal="slide-right">
          <label>
            Nama
            <input name="name" required placeholder="Nama Anda" />
          </label>
          <label>
            Kontak
            <input name="contact" required placeholder="Email / WhatsApp" />
          </label>
          <label>
            Pesan
            <textarea
              name="message"
              required
              rows={4}
              placeholder={
                brandName ? `Ceritakan kebutuhan ${brandName} Anda` : 'Ceritakan kebutuhan Anda'
              }
            />
          </label>
          <button className="btn btn--primary" type="submit" disabled={submitting}>
            {submitting ? 'Mengirim...' : 'Kirim pesan ↗'}
          </button>
          <p className="contact-section__status" role="status">
            {status}
          </p>
        </form>
      </div>
    </section>
  );
}
