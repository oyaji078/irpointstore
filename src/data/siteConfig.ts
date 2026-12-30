import { brands as defaultBrands, type Brand, type BrandId } from './brands';

export interface ContactInfo {
  whatsapp: string;
  email: string;
  telegram: string;
}

export type BrandContacts = Record<BrandId, ContactInfo>;

export interface HeroContent {
  eyebrow: string;
  titlePrefix: string;
  titleAccent: string;
  lead: string;
  primaryCta: string;
  secondaryCta: string;
}

export interface AboutPillar {
  title: string;
  desc: string;
}

export interface AboutContent {
  eyebrow: string;
  titlePrefix: string;
  titleAccent: string;
  text: string;
  pillars: AboutPillar[];
}

export interface MediaConfig {
  mascotUrl: string;
  storeImageUrl: string;
  sikuotaMascotUrl: string;
  sikuotaLogoLightUrl: string;
  sikuotaLogoDarkUrl: string;
}

export interface SiteConfig {
  contact: ContactInfo;
  brandContacts: BrandContacts;
  hero: HeroContent;
  about: AboutContent;
  brands: Brand[];
  media: MediaConfig;
}

export const defaultSiteConfig: SiteConfig = {
  contact: {
    whatsapp: '',
    email: '',
    telegram: '',
  },
  brandContacts: {
    store: { whatsapp: '', email: '', telegram: '' },
    sikuota: { whatsapp: '', email: '', telegram: '' },
    works: { whatsapp: '', email: '', telegram: '' },
  },
  hero: {
    eyebrow: 'IRPOINT · EKOSISTEM DIGITAL',
    titlePrefix: 'Lebih dekat dengan',
    titleAccent: 'hal yang berguna.',
    lead: 'Tiga bidang usaha dalam satu ekosistem: membantu kebutuhan perangkat, layanan digital, dan pengembangan teknologi dengan pengalaman yang nyaman.',
    primaryCta: 'Jelajahi usaha ↗',
    secondaryCta: 'Hubungi kami',
  },
  about: {
    eyebrow: '02 / TENTANG KAMI',
    titlePrefix: 'Teknologi terasa lebih baik saat',
    titleAccent: 'mudah digunakan.',
    text: 'Kami mempertemukan perangkat kerja, layanan digital harian, dan pengembangan sistem dalam satu ekosistem yang ringan, terhubung, dan terus bertumbuh.',
    pillars: [
      {
        title: 'Terarah',
        desc: 'Rekomendasi perangkat dan layanan disesuaikan dengan kebutuhan nyata Anda.',
      },
      {
        title: 'Praktis',
        desc: 'Alur pemesanan dan pembayaran dirancang ringkas tanpa langkah yang berbelit.',
      },
      {
        title: 'Terhubung',
        desc: 'Perangkat, kuota, dan sistem otomasi saling mendukung dalam satu ekosistem.',
      },
    ],
  },
  brands: defaultBrands,
  media: {
    mascotUrl: '/assets/maskotir.webp',
    storeImageUrl: '/assets/maskotir.webp',
    sikuotaMascotUrl: '/assets/sikuota-mascot.webp',
    sikuotaLogoLightUrl: '/assets/sikuota-logo-light.svg',
    sikuotaLogoDarkUrl: '/assets/sikuota-logo.svg',
  },
};
