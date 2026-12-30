import { useContact } from '../context/ContactContext';
import type { Brand } from '../data/brands';

export function BrandVisual({ brand }: { brand: Brand }) {
  const { siteConfig } = useContact();
  const { media } = siteConfig;

  return (
    <div className="brand-visual">
      <img
        className="brand-visual__paper-sun"
        src="/assets/papercut/desktop/01_matahari_merah.webp"
        alt=""
        aria-hidden="true"
        loading="lazy"
      />
      <img
        className="brand-visual__paper-bg"
        src="/assets/papercut/desktop/04_pegunungan_putih_pagoda.webp"
        alt=""
        aria-hidden="true"
        loading="lazy"
      />

      {brand.imageUrl ? (
        <>
          <img
            className="brand-visual__store-mascot"
            src={brand.imageUrl}
            alt={brand.name}
          />
          <span className="brand-visual__store-badge">{brand.name}</span>
        </>
      ) : brand.id === 'store' ? (
        <>
          <img
            className="brand-visual__store-mascot"
            src={media.storeImageUrl}
            alt="Maskot IRPoint Store"
            width={600}
            height={900}
          />
          <span className="brand-visual__store-badge">{brand.name}</span>
        </>
      ) : brand.id === 'sikuota' ? (
        <>
          <img
            className="brand-visual__sikuota-logo"
            src={media.sikuotaLogoDarkUrl}
            alt="Logo Sikuota"
            width={230}
            height={65}
          />
          <img
            className="brand-visual__sikuota-mascot"
            src={media.sikuotaMascotUrl}
            alt="Maskot SIM Sikuota"
            width={700}
            height={700}
          />
        </>
      ) : brand.id === 'works' ? (
        <>
          <div className="brand-visual__terminal">
            <div className="brand-visual__terminal-bar">
              <span>IRPOINT_WORKS.EXE</span>
              <span>● ● ●</span>
            </div>
            <div className="brand-visual__terminal-lines">
              <span>
                &gt; build useful things
                <span className="brand-visual__cursor">_</span>
              </span>
              <span>&gt; create with care</span>
              <span>&gt; status: ready</span>
            </div>
          </div>
          <div className="brand-visual__pixel-sun" aria-hidden="true" />
        </>
      ) : (
        <>
          <img
            className="brand-visual__store-mascot"
            src={media.mascotUrl}
            alt={brand.name}
          />
          <span className="brand-visual__store-badge">{brand.name}</span>
        </>
      )}
    </div>
  );
}
