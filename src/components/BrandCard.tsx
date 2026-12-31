import { Link } from 'react-router-dom';
import { getUnitAssets, resolveUnitKey, type Brand } from '../data/brands';

interface BrandCardProps {
  brand: Brand;
  index: number;
}

export function BrandCard({ brand, index }: BrandCardProps) {
  const unitKey = resolveUnitKey(brand, index);
  const unitAssets = getUnitAssets(unitKey);

  return (
    <Link
      to={brand.path}
      className={`brand-card brand-card--${unitKey}`}
      data-reveal="zoom-in"
      data-reveal-delay={String((index % 4) + 1)}
    >
      <div className="brand-card__stage">
        <img
          className="brand-card__stage-bg"
          src={unitAssets.banner}
          alt=""
          width={640}
          height={360}
          aria-hidden="true"
          loading="lazy"
        />

        <img
          className="brand-card__emblem"
          src={unitAssets.emblem}
          alt=""
          width={40}
          height={40}
          aria-hidden="true"
          loading="lazy"
        />

        <img
          className="brand-card__stage-mascot"
          src={brand.imageUrl || unitAssets.mascot}
          alt={brand.name}
          width={600}
          height={900}
          loading="lazy"
        />
      </div>

      <div className="brand-card__body">
        <p className="brand-card__kicker">{brand.category}</p>
        <h3 className="brand-card__title">{brand.name}</h3>
        <p className="brand-card__desc">{brand.intro}</p>
        <div className="brand-card__foot">
          <span>Lihat halaman {brand.name}</span>
          <span className="brand-card__arrow" aria-hidden="true">
            ↗
          </span>
        </div>
      </div>
    </Link>
  );
}
