import {
  getBrandById,
  resolveDioramaTheme,
  type BrandId,
} from '../data/brands';
import { useContact } from '../context/ContactContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useReveal } from '../hooks/useReveal';
import { ContactSection } from '../components/ContactSection';
import { PaperWave } from '../components/PaperWave';

const BIRDS = [1, 2, 3, 4] as const;

export function BrandPage({ brandId }: { brandId: BrandId }) {
  const { siteConfig } = useContact();
  const brandIndex = siteConfig.brands.findIndex((b) => b.id === brandId);
  const brand =
    (brandIndex >= 0 ? siteConfig.brands[brandIndex] : undefined) ??
    siteConfig.brands[0];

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
  const dioramaTheme = resolveDioramaTheme(brand, brandIndex >= 0 ? brandIndex : 0);
  const birdsForTheme =
    dioramaTheme === 'brazil'
      ? ([1, 2, 4] as const)
      : dioramaTheme === 'yunani'
        ? ([2, 3, 4] as const)
        : ([1, 3] as const);
  const showClouds = dioramaTheme === 'brazil';

  const heroMascot =
    brand.imageUrl ||
    (brand.id === 'sikuota'
      ? siteConfig.media.sikuotaMascotUrl
      : brand.id === 'store'
        ? siteConfig.media.storeImageUrl
        : siteConfig.media.mascotUrl);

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
      <section className={`papercut-diorama papercut-diorama--${dioramaTheme}`}>
        <div className="papercut-diorama__stage" aria-hidden="true">
          <picture
            className="papercut-diorama__layer papercut-diorama__layer--sun"
            style={{ zIndex: 1 }}
          >
            <source
              media="(max-width: 768px)"
              srcSet="/assets/papercut/mobile/01_matahari_merah.webp"
            />
            <img
              src="/assets/papercut/desktop/01_matahari_merah.webp"
              alt=""
              fetchPriority="high"
            />
          </picture>

          {showClouds && (
            <>
              <picture
                className="papercut-diorama__layer papercut-diorama__layer--clouds"
                style={{ zIndex: 3 }}
              >
                <source
                  media="(max-width: 768px)"
                  srcSet="/assets/papercut/mobile/02_awan_langit.webp"
                />
                <img src="/assets/papercut/desktop/02_awan_langit.webp" alt="" />
              </picture>

              <picture
                className="papercut-diorama__layer papercut-diorama__layer--clouds-b"
                style={{ zIndex: 3 }}
              >
                <source
                  media="(max-width: 768px)"
                  srcSet="/assets/papercut/mobile/02_awan_langit.webp"
                />
                <img src="/assets/papercut/desktop/02_awan_langit.webp" alt="" />
              </picture>
            </>
          )}

          {birdsForTheme.map((num) => (
            <img
              key={num}
              className={`papercut-diorama__bird papercut-diorama__bird--${num}`}
              src={`/assets/papercut/birds/bird-${num}.webp`}
              alt=""
              decoding="async"
            />
          ))}

          {dioramaTheme === 'jepang' && (
            <>
              <picture
                className="papercut-diorama__layer papercut-diorama__layer--mountains"
                style={{ zIndex: 5 }}
              >
                <source
                  media="(max-width: 768px)"
                  srcSet={
                    brand.id === 'store'
                      ? '/assets/papercut/mobile/04b_pegunungan_biru_kabut.webp'
                      : '/assets/papercut/mobile/04_pegunungan_putih_pagoda.webp'
                  }
                />
                <img
                  src={
                    brand.id === 'store'
                      ? '/assets/papercut/desktop/04b_pegunungan_biru_kabut.webp'
                      : '/assets/papercut/desktop/04_pegunungan_putih_pagoda.webp'
                  }
                  alt=""
                />
              </picture>
              {brand.id !== 'store' && (
                <picture
                  className="papercut-diorama__layer papercut-diorama__layer--bridge"
                  style={{ zIndex: 6 }}
                >
                  <source
                    media="(max-width: 768px)"
                    srcSet="/assets/papercut/mobile/05_jembatan_lengkung_putih.webp"
                  />
                  <img
                    src="/assets/papercut/desktop/05_jembatan_lengkung_putih.webp"
                    alt=""
                  />
                </picture>
              )}
              <picture
                className="papercut-diorama__layer papercut-diorama__layer--trees"
                style={{ zIndex: 7 }}
              >
                <source
                  media="(max-width: 768px)"
                  srcSet="/assets/papercut/mobile/06_pohon_daun_merah.webp"
                />
                <img
                  src="/assets/papercut/desktop/06_pohon_daun_merah.webp"
                  alt=""
                />
              </picture>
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
            </>
          )}

          {dioramaTheme === 'brazil' && (
            <>
              <img
                className="papercut-diorama__prop papercut-diorama__prop--sugarloaf"
                src="/assets/papercut/themes/brazil/11_gunung_sugarloaf_satuan.png"
                alt=""
                decoding="async"
              />
              <img
                className="papercut-diorama__prop papercut-diorama__prop--monstera-left"
                src="/assets/papercut/themes/brazil/12_buket_monstera_heliconia_satuan.png"
                alt=""
                decoding="async"
              />
              <img
                className="papercut-diorama__prop papercut-diorama__prop--monstera-right"
                src="/assets/papercut/themes/brazil/12_buket_monstera_heliconia_satuan.png"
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
            </>
          )}

          {dioramaTheme === 'mesir' && (
            <>
              <img
                className="papercut-diorama__prop papercut-diorama__prop--pyramid"
                src="/assets/papercut/themes/mesir/09_piramida_giza_satuan.png"
                alt=""
                decoding="async"
              />
              <img
                className="papercut-diorama__prop papercut-diorama__prop--obelisk"
                src="/assets/papercut/themes/mesir/11_obelisk_mesir_satuan.png"
                alt=""
                decoding="async"
              />
              <img
                className="papercut-diorama__prop papercut-diorama__prop--sphinx"
                src="/assets/papercut/themes/mesir/10_patung_sphinx_satuan.png"
                alt=""
                decoding="async"
              />
              <img
                className="papercut-diorama__strip-bottom"
                src="/assets/papercut/themes/mesir/12_bukit_pasir_gurun_16x9.png"
                alt=""
                decoding="async"
              />
            </>
          )}

          {dioramaTheme === 'yunani' && (
            <>
              <img
                className="papercut-diorama__prop papercut-diorama__prop--parthenon"
                src="/assets/papercut/themes/yunani/08_kuil_parthenon_satuan.png"
                alt=""
                decoding="async"
              />
              <img
                className="papercut-diorama__prop papercut-diorama__prop--santorini"
                src="/assets/papercut/themes/yunani/09_kubah_santorini_satuan.png"
                alt=""
                decoding="async"
              />
              <img
                className="papercut-diorama__prop papercut-diorama__prop--pillar-left"
                src="/assets/papercut/themes/yunani/10_pilar_doria_satuan.png"
                alt=""
                decoding="async"
              />
              <img
                className="papercut-diorama__prop papercut-diorama__prop--pillar-right"
                src="/assets/papercut/themes/yunani/10_pilar_doria_satuan.png"
                alt=""
                decoding="async"
              />
              <img
                className="papercut-diorama__strip-bottom"
                src="/assets/papercut/themes/yunani/11_ombak_laut_aegea_16x9.png"
                alt=""
                decoding="async"
              />
            </>
          )}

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
        <img
          className="brand-section-ornament brand-section-ornament--right"
          src={
            dioramaTheme === 'brazil'
              ? '/assets/papercut/themes/brazil/12_buket_monstera_heliconia_satuan.png'
              : dioramaTheme === 'mesir'
                ? '/assets/papercut/themes/mesir/11_obelisk_mesir_satuan.png'
                : dioramaTheme === 'yunani'
                  ? '/assets/papercut/themes/yunani/10_pilar_doria_satuan.png'
                  : '/assets/papercut/desktop/06_pohon_daun_merah.webp'
          }
          alt=""
          aria-hidden="true"
          loading="lazy"
        />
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
          <img
            className="brand-section-ornament brand-section-ornament--left"
            src={
              dioramaTheme === 'brazil'
                ? '/assets/papercut/themes/brazil/11_gunung_sugarloaf_satuan.png'
                : dioramaTheme === 'mesir'
                  ? '/assets/papercut/themes/mesir/09_piramida_giza_satuan.png'
                  : dioramaTheme === 'yunani'
                    ? '/assets/papercut/themes/yunani/09_kubah_santorini_satuan.png'
                    : '/assets/papercut/desktop/04b_pegunungan_biru_kabut.webp'
            }
            alt=""
            aria-hidden="true"
            loading="lazy"
          />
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

      <ContactSection
        brandId={brand.id}
        brandName={brand.name}
        dioramaTheme={dioramaTheme}
      />
    </main>
  );
}
