import type { BrandId } from '../data/brands';
import { useContact } from '../context/ContactContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useReveal } from '../hooks/useReveal';
import { BrandVisual } from '../components/BrandVisual';
import { ContactSection } from '../components/ContactSection';
import { PaperWave } from '../components/PaperWave';

export function BrandPage({ brandId }: { brandId: BrandId }) {
  const { siteConfig } = useContact();
  const brand =
    siteConfig.brands.find((b) => b.id === brandId) ?? siteConfig.brands[0];

  useDocumentMeta({
    title: `${brand.name} — IRPoint Store`,
    description: `${brand.role}. ${brand.intro}`,
    path: brand.path,
    themeColor: brand.themeColor,
  });
  useReveal();

  const themeVariant =
    brand.id === 'store' || brand.id === 'sikuota' || brand.id === 'works'
      ? brand.id
      : 'store';

  return (
    <main className="brand-page" data-brand={themeVariant}>
      <section className="brand-hero papercut-band">
        <div className="papercut-band__bg" aria-hidden="true">
          <picture className="papercut-band__mountains">
            <source
              media="(max-width: 768px)"
              srcSet="/assets/papercut/mobile/04_pegunungan_putih_pagoda.webp"
            />
            <img
              src="/assets/papercut/desktop/04_pegunungan_putih_pagoda.webp"
              alt=""
              loading="lazy"
            />
          </picture>
        </div>

        <div className="shell papercut-band__content brand-hero__grid">
          <div data-reveal="slide-left">
            <p className="eyebrow">{brand.role}</p>
            <h1 className="brand-hero__title" data-reveal="mask">
              {brand.title}
            </h1>
            <p className="brand-hero__lead">{brand.intro}</p>
            <div className="brand-hero__actions">
              <a href="#kontak" className="btn btn--brand">
                Hubungi {brand.name} ↗
              </a>
              <a href="#layanan" className="btn btn--outline">
                Lihat layanan
              </a>
            </div>
          </div>

          <div data-reveal="zoom-in" data-reveal-delay="1">
            <BrandVisual brand={brand} />
          </div>
        </div>
      </section>

      <section id="layanan" className="brand-services shell" data-reveal="fade">
        <p className="eyebrow">LAYANAN / {brand.name.toUpperCase()}</p>
        <h2 data-reveal="mask">Apa yang bisa kami bantu?</h2>

        <div className="brand-services__grid">
          {brand.services.map((service, index) => (
            <article
              key={service.title}
              className="brand-services__card"
              data-reveal="flip"
              data-reveal-delay={String(index + 1)}
            >
              <span>0{index + 1}</span>
              <h3>{service.title}</h3>
              <p>{service.desc}</p>
            </article>
          ))}
        </div>
      </section>

      <PaperWave
        fillMid="rgba(225, 221, 212, 0.45)"
        fillFront="var(--brand-layer, var(--surface-layer))"
      />

      <ContactSection brandId={brand.id} brandName={brand.name} />
    </main>
  );
}
