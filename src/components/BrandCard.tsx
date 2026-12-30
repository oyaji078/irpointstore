import { Link } from 'react-router-dom';
import { useContact } from '../context/ContactContext';
import type { Brand } from '../data/brands';

interface BrandCardProps {
  brand: Brand;
  index: number;
}

export function BrandCard({ brand, index }: BrandCardProps) {
  const { siteConfig } = useContact();
  const { media } = siteConfig;
  const variant =
    brand.id === 'store' || brand.id === 'sikuota' || brand.id === 'works'
      ? brand.id
      : 'store';

  return (
    <Link
      to={brand.path}
      className={`brand-card brand-card--${variant}`}
      data-reveal="zoom-in"
      data-reveal-delay={String((index % 3) + 1)}
    >
      <div className="brand-card__stage">
        <img
          className="brand-card__stage-bg"
          src="/assets/papercut/card-mountains.webp"
          alt=""
          width={640}
          height={360}
          aria-hidden="true"
          loading="lazy"
        />

        {brand.imageUrl ? (
          <img
            className="brand-card__stage-mascot"
            src={brand.imageUrl}
            alt={brand.name}
            loading="lazy"
          />
        ) : brand.id === 'store' ? (
          <img
            className="brand-card__stage-mascot"
            src={media.storeImageUrl}
            alt=""
            width={600}
            height={900}
            loading="lazy"
          />
        ) : brand.id === 'sikuota' ? (
          <>
            <img
              className="brand-card__stage-logo brand-card__stage-logo--light"
              src={media.sikuotaLogoLightUrl}
              alt=""
              width={210}
              height={60}
              loading="lazy"
            />
            <img
              className="brand-card__stage-logo brand-card__stage-logo--dark"
              src={media.sikuotaLogoDarkUrl}
              alt=""
              width={210}
              height={60}
              loading="lazy"
            />
          </>
        ) : brand.id === 'works' ? (
          <div className="brand-card__stage-works" aria-hidden="true">
            <div className="brand-card__stage-works-top">
              <span>IRPOINT_WORKS.EXE</span>
              <span>● ● ●</span>
            </div>
            <div>
              <div>&gt; web &amp; sistem</div>
              <div>&gt; otomasi bisnis</div>
            </div>
          </div>
        ) : (
          <img
            className="brand-card__stage-mascot"
            src={media.mascotUrl}
            alt=""
            loading="lazy"
          />
        )}
      </div>

      <div className="brand-card__body">
        <p className="brand-card__kicker">{brand.category}</p>
        <h3 className="brand-card__title">{brand.name}</h3>
        <p className="brand-card__desc">{brand.intro}</p>
        <span className="brand-card__link">
          Lihat {brand.name} <span aria-hidden="true">→</span>
        </span>
      </div>
    </Link>
  );
}
