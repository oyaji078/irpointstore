import { brands as defaultBrands, type Brand } from './brands';

export interface ContactInfo {
  whatsapp: string;
  email: string;
  telegram: string;
  instagram: string;
  tiktok: string;
  socialUrl: string;
}

export type ContactMode = 'shared' | 'per-unit';
export type BrandContacts = Record<string, ContactInfo>;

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

export interface FaqItem {
  question: string;
  answer: string;
}

export interface MediaConfig {
  mascotUrl: string;
  storeImageUrl: string;
  sikuotaMascotUrl: string;
  sikuotaLogoLightUrl: string;
  sikuotaLogoDarkUrl: string;
}

export interface SiteConfig {
  contactMode: ContactMode;
  contact: ContactInfo;
  brandContacts: BrandContacts;
  hero: HeroContent;
  about: AboutContent;
  brands: Brand[];
  faqs: FaqItem[];
  media: MediaConfig;
}

export const emptyContact: ContactInfo = {
  whatsapp: '',
  email: '',
  telegram: '',
  instagram: '',
  tiktok: '',
  socialUrl: '',
};

export const defaultSiteConfig: SiteConfig = {
  contactMode: 'per-unit',
  contact: { ...emptyContact },
  brandContacts: {
    store: { ...emptyContact },
    sikuota: { ...emptyContact },
    works: { ...emptyContact },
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
  faqs: [
    {
      question: 'Apa saja layanan dalam ekosistem IRPoint Store?',
      answer:
        'IRPoint Store menaungi tiga unit usaha: IRPoint Store untuk laptop dan aksesori kerja terkurasi, Sikuota untuk layanan kuota internet berbasis QRIS dan chat, serta IRPoint Works untuk pengembangan website, integrasi sistem, dan otomasi bisnis.',
    },
    {
      question: 'Bagaimana cara memesan layanan kuota di Sikuota?',
      answer:
        'Pemesanan di Sikuota cukup dilakukan dalam tiga langkah: pilih paket kuota internet melalui chat, lakukan pembayaran dengan QRIS sesuai nominal tagihan, lalu tunggu konfirmasi pemrosesan pesanan secara otomatis.',
    },
    {
      question: 'Apakah IRPoint Works menerima pembuatan website dan otomasi?',
      answer:
        'Ya. IRPoint Works merancang website company profile, aplikasi web khusus, bot layanan, integrasi API, serta otomasi alur kerja bisnis yang terhubung dengan kebutuhan operasional Anda.',
    },
  ],
  media: {
    mascotUrl: '/assets/maskotir.webp',
    storeImageUrl: '/assets/maskotir.webp',
    sikuotaMascotUrl: '/assets/sikuota-mascot.webp',
    sikuotaLogoLightUrl: '/assets/sikuota-logo-light.svg',
    sikuotaLogoDarkUrl: '/assets/sikuota-logo.svg',
  },
};
