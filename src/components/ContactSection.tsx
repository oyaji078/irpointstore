import React, { useState } from 'react';
import { useContact } from '../context/ContactContext';

export function ContactSection() {
  const { contact } = useContact();
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const payload = Object.fromEntries(new FormData(form));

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
      <picture className="contact-section__paper-bg" aria-hidden="true">
        <source
          media="(max-width: 768px)"
          srcSet="/assets/papercut/mobile/07_kabut_depan_bawah.webp"
        />
        <img
          src="/assets/papercut/desktop/07_kabut_depan_bawah.webp"
          alt=""
          loading="lazy"
        />
      </picture>
      <div className="shell contact-section__inner">
        <div className="contact-section__info" data-reveal="slide-left">
          <p className="eyebrow">03 / KONTAK</p>
          <h2 data-reveal="mask">
            Mari mulai <em>percakapan.</em>
          </h2>
          <p>
            Hubungi kami untuk konsultasi perangkat, layanan kuota digital, kolaborasi sistem, atau
            pertanyaan lain.
          </p>

          <div className="contact-section__links">
            {contact.whatsapp && (
              <a href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`}>
                <strong>WhatsApp</strong>
                <span>{contact.whatsapp} ↗</span>
              </a>
            )}
            {contact.email && (
              <a href={`mailto:${contact.email}`}>
                <strong>Email</strong>
                <span>{contact.email} ↗</span>
              </a>
            )}
            {contact.telegram && (
              <a href={`https://t.me/${contact.telegram.replace('@', '')}`}>
                <strong>Telegram</strong>
                <span>{contact.telegram} ↗</span>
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
            <textarea name="message" required rows={4} placeholder="Ceritakan kebutuhan Anda" />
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
