import { getBrandById, type BrandId } from '../data/brands';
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
  const defaultBrand = getBrandById(brand.id);
  const showcaseTitle =
    brand.showcaseTitle ??
    defaultBrand.showcaseTitle ??
    `Katalog & Portofolio ${brand.name}`;
  const showcaseSubtitle =
    brand.showcaseSubtitle ??
    defaultBrand.showcaseSubtitle ??
    `Pilihan produk, layanan, dan karya terbaru dari ${brand.name}.`;
  const showcaseItems =
    brand.showcaseItems !== undefined
      ? brand.showcaseItems
      : (defaultBrand.showcaseItems ?? []);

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

        <div
          className={
            brand.services.length >= 5
              ? 'brand-services__grid brand-services__grid--masonry'
              : 'brand-services__grid'
          }
        >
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

      {showcaseItems.length > 0 && (
        <section id="katalog" className="brand-showcase shell" data-reveal="fade">
          <div className="brand-showcase__head">
            <div>
              <p className="eyebrow">
                {brand.id === 'works'
                  ? `PORTOFOLIO / ${brand.name.toUpperCase()}`
                  : `KATALOG / ${brand.name.toUpperCase()}`}
              </p>
              <h2 data-reveal="mask">{showcaseTitle}</h2>
              {showcaseSubtitle && (
                <p className="brand-showcase__lead">{showcaseSubtitle}</p>
              )}
            </div>
            <a href="#kontak" className="btn btn--outline">
              Konsultasi {brand.name} ↗
            </a>
          </div>

          <div
            className={
              showcaseItems.length >= 5
                ? 'brand-showcase__grid brand-showcase__grid--masonry'
                : 'brand-showcase__grid'
            }
          >
            {showcaseItems.map((item, idx) => (
              <article
                key={item.id || `${item.title}-${idx}`}
                className="brand-showcase__card"
                data-reveal="zoom-in"
                data-reveal-delay={String((idx % 3) + 1)}
              >
                <div className="brand-showcase__media">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div className="brand-showcase__placeholder" aria-hidden="true">
                      <span>{brand.name}</span>
                    </div>
                  )}
                  <div className="brand-showcase__badges">
                    {item.category && (
                      <span className="brand-showcase__cat">{item.category}</span>
                    )}
                    {item.priceOrBadge && (
                      <span className="brand-showcase__price">
                        {item.priceOrBadge}
                      </span>
                    )}
                  </div>
                </div>

                <div className="brand-showcase__body">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>

                  {item.tags && item.tags.length > 0 && (
                    <div className="brand-showcase__tags">
                      {item.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  )}

                  <div className="brand-showcase__footer">
                    {item.linkUrl ? (
                      <a
                        href={item.linkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="brand-showcase__link"
                      >
                        Lihat detail ↗
                      </a>
                    ) : (
                      <a href="#kontak" className="brand-showcase__link">
                        Tanya / Pesan ↗
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <PaperWave
        fillMid="rgba(225, 221, 212, 0.45)"
        fillFront="var(--brand-layer, var(--surface-layer))"
      />

      <ContactSection brandId={brand.id} brandName={brand.name} />
    </main>
  );
}
