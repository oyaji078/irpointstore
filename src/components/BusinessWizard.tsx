import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useContact } from '../context/ContactContext';
import { getUnitAssets, resolveUnitKey, type BrandId } from '../data/brands';

interface BusinessWizardProps {
  active?: BrandId;
}

export function BusinessWizard({ active }: BusinessWizardProps) {
  const { siteConfig } = useContact();

  return (
    <nav className="wizard-nav" aria-label="Pilih unit usaha">
      {siteConfig.brands.map((brand, index) => {
        const isActive = active === brand.id;
        const unitKey = resolveUnitKey(brand, index);
        const unitAssets = getUnitAssets(unitKey);

        return (
          <Link
            key={brand.id}
            to={brand.path}
            data-wizard-brand={unitKey}
            style={{ '--wizard-brand-color': brand.themeColor || '#0c342c' } as CSSProperties}
            className={
              isActive ? 'wizard-nav__item wizard-nav__item--active' : 'wizard-nav__item'
            }
            aria-current={isActive ? 'page' : undefined}
          >
            <img
              className="wizard-nav__emblem"
              src={unitAssets.emblem}
              alt=""
              width={18}
              height={18}
              aria-hidden="true"
            />
            <span>{brand.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
