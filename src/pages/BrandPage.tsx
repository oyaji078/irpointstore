import { useEffect } from 'react';
import {
  getBrandById,
  getUnitAssets,
  resolveUnitKey,
  type BrandId,
} from '../data/brands';
import { useContact } from '../context/ContactContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useReveal } from '../hooks/useReveal';
import { ContactSection } from '../components/ContactSection';
import { PaperWave } from '../components/PaperWave';

export function BrandPage({ brandId }: { brandId: BrandId }) {
  const { siteConfig } = useContact();
  const brandIndex = siteConfig.brands.findIndex((b) => b.id === brandId);
  const brand =
    (brandIndex >= 0 ? siteConfig.brands[brandIndex] : undefined) ??
    siteConfig.brands[0];

  const unitKey = resolveUnitKey(brand, brandIndex >= 0 ? brandIndex : 0);
  const unitAssets = getUnitAssets(unitKey);
  const defaultBrand = getBrandById(unitKey);

  useDocumentMeta({
    title: `${brand.name} — IRPoint Store`,
    description: `${brand.role}. ${brand.intro}`,
    path: brand.path,
    themeColor: brand.themeColor,
  });
  useReveal();

  const heroMascot = brand.imageUrl || unitAssets.mascot;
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
  const unitFaqs =
    brand.faqs && brand.faqs.length > 0
      ? brand.faqs
      : (defaultBrand.faqs ?? []);

  useEffect(() => {
    const id = 'brand-faq-jsonld';
    const existing = document.getElementById(id);
    if (existing) existing.remove();
    if (unitFaqs.length === 0) return;

    const script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: unitFaqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [unitFaqs]);

  return (
    <main className="brand-page" data-brand={unitKey}>
      <section className={`papercut-diorama papercut-diorama--unit papercut-diorama--unit-${unitKey}`}>
        <div className="papercut-diorama__stage" aria-hidden="true">
          <picture
            className="papercut-diorama__layer papercut-diorama__layer--unit-bg"
            style={{ zIndex: 1 }}
          >
            <source media="(max-width: 768px)" srcSet={unitAssets.bgMobile} />
            <img src={unitAssets.bgDesktop} alt="" fetchPriority="high" />
          </picture>

          <img
            className="papercut-diorama__unit-prop papercut-diorama__unit-prop--left"
            src={unitAssets.props[0]}
            alt=""
            decoding="async"
          />
          <img
            className="papercut-diorama__unit-prop papercut-diorama__unit-prop--right"
            src={unitAssets.props[1]}
            alt=""
            decoding="async"
          />

          <picture
            className="papercut-diorama__layer papercut-diorama__layer--mist"
            style={{ zIndex: 8 }}
          >
            <source
              media="(max-width: 768px)"
              srcSet="/assets/papercut/mobile/07_kabut_depan_bawah.webp"
            />
            <img
              src="/assets/papercut/desktop/07_kabut_depan_bawah.webp"
              alt=""
            />
          </picture>

          <img
            className="papercut-diorama__mascot"
            src={heroMascot}
            alt={brand.name}
            width={600}
            height={900}
            fetchPriority="high"
          />
        </div>

        <div className="papercut-diorama__content">
          <div className="home-hero-typo">
            <p className="eyebrow">{brand.role}</p>
            <h1>{brand.title}</h1>
            <p className="home-hero-typo__lead">{brand.intro}</p>
            <div className="home-hero-typo__actions">
              <a href="#kontak" className="btn btn--brand">
                Hubungi {brand.name} ↗
              </a>
              <a href="#layanan" className="btn btn--outline">
                Lihat layanan
              </a>
            </div>
          </div>
        </div>
      </section>

      <PaperWave fillFront="var(--surface-paper)" />

      <section id="layanan" className="brand-services shell" data-reveal="fade">
        <div className="brand-services__header">
          <img
            className="brand-services__emblem"
            src={unitAssets.emblem}
            alt=""
            width={56}
            height={56}
            aria-hidden="true"
            loading="lazy"
          />
          <div>
            <p className="eyebrow">LAYANAN / {brand.name.toUpperCase()}</p>
            <h2 data-reveal="mask">Apa yang bisa kami bantu?</h2>
          </div>
        </div>

        <div
          className={
            brand.services.length >= 5
              ? 'brand-services__grid brand-services__grid--masonry'
              : 'brand-services__grid'
          }
        >
          {brand.services.map((service, index) => {
            const iconSrc =
              service.iconUrl ||
              unitAssets.serviceIcons[index % unitAssets.serviceIcons.length];
            return (
              <article
                key={service.title}
                className="brand-services__card"
                data-reveal="flip"
                data-reveal-delay={String(index + 1)}
              >
                <div className="brand-services__card-top">
                  <span>0{index + 1}</span>
                  {iconSrc && (
                    <img
                      className="brand-services__icon"
                      src={iconSrc}
                      alt=""
                      width={48}
                      height={48}
                      aria-hidden="true"
                      loading="lazy"
                    />
                  )}
                </div>
                <h3>{service.title}</h3>
                <p>{service.desc}</p>
              </article>
            );
          })}
        </div>
      </section>

      {showcaseItems.length > 0 && (
        <section id="katalog" className="brand-showcase shell" data-reveal="fade">
          <div className="brand-showcase__head">
            <div>
              <p className="eyebrow">
                {unitKey === 'works'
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
                  <img
                    src={item.imageUrl || unitAssets.banner}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                  />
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

      {unitFaqs.length > 0 && (
        <section id="faq" className="brand-faq shell" data-reveal="fade">
          <div className="brand-faq__head">
            <p className="eyebrow">TANYA JAWAB / {brand.name.toUpperCase()}</p>
            <h2 data-reveal="mask">Pertanyaan yang sering diajukan</h2>
          </div>

          <div className="brand-faq__list">
            {unitFaqs.map((item) => (
              <details key={item.question} className="brand-faq__item">
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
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
