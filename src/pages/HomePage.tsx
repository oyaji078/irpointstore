import { useContact } from '../context/ContactContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useReveal } from '../hooks/useReveal';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { BrandCard } from '../components/BrandCard';
import { ContactSection } from '../components/ContactSection';
import { PaperWave } from '../components/PaperWave';

const DIORAMA_LAYERS = [
  { file: '01_matahari_merah.webp', z: 1, cls: 'papercut-diorama__layer--sun' },
  { file: '02_awan_langit.webp', z: 3, cls: 'papercut-diorama__layer--clouds' },
  { file: '02_awan_langit.webp', z: 3, cls: 'papercut-diorama__layer--clouds-b', key: 'clouds-b' },
  { file: '04_pegunungan_putih_pagoda.webp', z: 5, cls: 'papercut-diorama__layer--mountains' },
  { file: '05_jembatan_lengkung_putih.webp', z: 6, cls: 'papercut-diorama__layer--bridge' },
  { file: '06_pohon_daun_merah.webp', z: 7, cls: 'papercut-diorama__layer--trees' },
  { file: '07_kabut_depan_bawah.webp', z: 8, cls: 'papercut-diorama__layer--mist' },
] as const;

const BIRDS = [1, 2, 3, 4] as const;

export function HomePage() {
  const { siteConfig } = useContact();
  const { hero, about, brands, media } = siteConfig;

  useDocumentMeta({
    title: 'IRPoint Store — Ekosistem Digital, Perangkat, Kuota & Studio Teknologi',
    description: hero.lead,
    path: '/',
    themeColor: '#0c342c',
  });
  useReveal();
  useScrollProgress();

  return (
    <main>
      <section className="papercut-diorama">
        <div className="papercut-diorama__stage" aria-hidden="true">
          {DIORAMA_LAYERS.map((layer) => (
            <picture
              key={'key' in layer ? layer.key : layer.file}
              className={`papercut-diorama__layer ${layer.cls}`}
              style={{ zIndex: layer.z }}
            >
              <source
                media="(max-width: 768px)"
                srcSet={`/assets/papercut/mobile/${layer.file}`}
              />
              <img
                src={`/assets/papercut/desktop/${layer.file}`}
                alt=""
                decoding="async"
                fetchPriority={layer.z === 1 ? 'high' : undefined}
              />
            </picture>
          ))}

          {BIRDS.map((num) => (
            <img
              key={num}
              className={`papercut-diorama__bird papercut-diorama__bird--${num}`}
              src={`/assets/papercut/birds/bird-${num}.webp`}
              alt=""
              decoding="async"
            />
          ))}

          <img
            className="papercut-diorama__mascot"
            src={media.mascotUrl}
            alt="Maskot IRPoint"
            width={600}
            height={900}
            fetchPriority="high"
          />
        </div>

        <div className="papercut-diorama__content">
          <div className="home-hero-typo">
            <p className="eyebrow">{hero.eyebrow}</p>
            <h1>
              {hero.titlePrefix} <em>{hero.titleAccent}</em>
            </h1>
            <p className="home-hero-typo__lead">{hero.lead}</p>
            <div className="home-hero-typo__actions">
              <a className="btn btn--primary" href="#usaha">
                {hero.primaryCta}
              </a>
              <a className="btn btn--outline" href="#kontak">
                {hero.secondaryCta}
              </a>
            </div>
          </div>
        </div>
      </section>

      <PaperWave fillFront="var(--surface-paper)" />

      <section id="usaha" className="section ecosystem-section" data-reveal>
        <picture className="ecosystem-section__ornament" aria-hidden="true">
          <source
            media="(max-width: 768px)"
            srcSet="/assets/papercut/mobile/02_awan_langit.webp"
          />
          <img src="/assets/papercut/desktop/02_awan_langit.webp" alt="" loading="lazy" />
        </picture>

        <div className="shell">
          <div className="section-heading">
            <div>
              <p className="eyebrow" data-reveal="fade">
                01 / TEMUKAN YANG ANDA BUTUHKAN
              </p>
              <h2 data-reveal="mask">
                Tiga bidang.
                <br />
                <em>Satu rumah.</em>
              </h2>
            </div>
            <p data-reveal="slide-right">
              IRPoint Store menaungi Sikuota dan IRPoint Works. Masing-masing memiliki fokus,
              layanan, dan identitas warna tersendiri.
            </p>
          </div>

          <div className="ecosystem-grid">
            {brands.map((brand, index) => (
              <BrandCard key={brand.id} brand={brand} index={index} />
            ))}
          </div>
        </div>
      </section>

      <PaperWave fillMid="rgba(20, 89, 70, 0.35)" fillFront="#0c342c" />

      <section className="about-band papercut-band" data-reveal>
        <div className="papercut-band__bg" aria-hidden="true">
          <picture className="papercut-band__mountains">
            <source
              media="(max-width: 768px)"
              srcSet="/assets/papercut/mobile/04b_pegunungan_biru_kabut.webp"
            />
            <img
              src="/assets/papercut/desktop/04b_pegunungan_biru_kabut.webp"
              alt=""
              loading="lazy"
            />
          </picture>
          <picture className="papercut-band__clouds">
            <source
              media="(max-width: 768px)"
              srcSet="/assets/papercut/mobile/02_awan_langit.webp"
            />
            <img src="/assets/papercut/desktop/02_awan_langit.webp" alt="" loading="lazy" />
          </picture>
        </div>

        <div className="shell papercut-band__content">
          <p className="eyebrow" data-reveal="fade">
            {about.eyebrow}
          </p>
          <div className="about-band__grid">
            <h2 data-reveal="mask">
              {about.titlePrefix} <em>{about.titleAccent}</em>
            </h2>
            <p className="about-band__text" data-reveal="slide-right">
              {about.text}
            </p>
          </div>

          <div className="about-band__pillars">
            {about.pillars.map((pillar, index) => (
              <article
                key={pillar.title}
                className="about-band__pillar"
                data-reveal="flip"
                data-reveal-delay={String(index + 1)}
              >
                <strong>{pillar.title}</strong>
                <p>{pillar.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <PaperWave
        fillMid="rgba(225, 221, 212, 0.45)"
        fillFront="var(--surface-paper)"
      />

      <section className="section aeo-section" aria-labelledby="faq-heading">
        <div className="shell">
          <div className="section-heading">
            <div>
              <p className="eyebrow" data-reveal="fade">
                03 / RINGKASAN &amp; TANYA JAWAB
              </p>
              <h2 id="faq-heading" data-reveal="mask">
                Informasi cepat <em>ekosistem IRPoint.</em>
              </h2>
              <p className="aeo-section__meta">
                Diperbarui <time dateTime="2026-12-30">30 Desember 2026</time> · IRPoint Store
              </p>
            </div>
            <p data-reveal="slide-right">
              Perbandingan fokus layanan dan jawaban singkat untuk membantu Anda memilih unit usaha
              yang tepat.
            </p>
          </div>

          <div className="aeo-section__table-wrap" data-reveal="zoom-in">
            <table className="aeo-section__table">
              <thead>
                <tr>
                  <th>Unit Usaha</th>
                  <th>Fokus Utama</th>
                  <th>Layanan</th>
                  <th>Alur Pemesanan</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>IRPoint Store</strong>
                  </td>
                  <td>Perangkat keras &amp; kerja</td>
                  <td>Laptop pilihan, aksesori kerja, konsultasi perangkat</td>
                  <td>Konsultasi spesifikasi &amp; pemesanan langsung</td>
                </tr>
                <tr>
                  <td>
                    <strong>Sikuota</strong>
                  </td>
                  <td>Kebutuhan kuota digital</td>
                  <td>Kuota internet, pembayaran QRIS, pesan via chat</td>
                  <td>Pilih paket, bayar QRIS, proses via chat</td>
                </tr>
                <tr>
                  <td>
                    <strong>IRPoint Works</strong>
                  </td>
                  <td>Studio teknologi &amp; sistem</td>
                  <td>Website &amp; sistem, otomasi bisnis, integrasi API/bot</td>
                  <td>Diskusi kebutuhan, perancangan, implementasi</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="aeo-section__faq-grid">
            <article className="aeo-section__faq-item" data-reveal="flip" data-reveal-delay="1">
              <h3>Apa saja layanan dalam ekosistem IRPoint Store?</h3>
              <p>
                IRPoint Store menaungi tiga unit usaha: IRPoint Store untuk laptop dan aksesori kerja
                terkurasi, Sikuota untuk layanan kuota internet berbasis QRIS dan chat, serta
                IRPoint Works untuk pengembangan website, integrasi sistem, dan otomasi bisnis.
              </p>
            </article>
            <article className="aeo-section__faq-item" data-reveal="flip" data-reveal-delay="2">
              <h3>Bagaimana cara memesan layanan kuota di Sikuota?</h3>
              <p>
                Pemesanan di Sikuota cukup dilakukan dalam tiga langkah: pilih paket kuota internet
                melalui chat, lakukan pembayaran dengan QRIS sesuai nominal tagihan, lalu tunggu
                konfirmasi pemrosesan pesanan secara otomatis.
              </p>
            </article>
            <article className="aeo-section__faq-item" data-reveal="flip" data-reveal-delay="3">
              <h3>Apakah IRPoint Works menerima pembuatan website dan otomasi?</h3>
              <p>
                Ya. IRPoint Works merancang website company profile, aplikasi web khusus, bot
                layanan, integrasi API, serta otomasi alur kerja bisnis yang terhubung dengan
                kebutuhan operasional Anda.
              </p>
            </article>
          </div>
        </div>
      </section>

      <PaperWave
        fillMid="rgba(225, 221, 212, 0.45)"
        fillFront="var(--brand-layer, var(--surface-layer))"
      />

      <ContactSection />
    </main>
  );
}
