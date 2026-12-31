export type BrandId = string;
export type DioramaTheme = 'jepang' | 'brazil' | 'mesir' | 'yunani';

export interface BrandService {
  title: string;
  desc: string;
}

export interface BrandShowcaseItem {
  id: string;
  title: string;
  category: string;
  priceOrBadge?: string;
  description: string;
  imageUrl?: string;
  linkUrl?: string;
  tags?: string[];
}

export interface Brand {
  id: BrandId;
  name: string;
  path: string;
  category: string;
  role: string;
  title: string;
  intro: string;
  themeColor: string;
  dioramaTheme?: DioramaTheme;
  imageUrl?: string;
  services: BrandService[];
  showcaseTitle?: string;
  showcaseSubtitle?: string;
  showcaseItems?: BrandShowcaseItem[];
}

export const brands: Brand[] = [
  {
    id: 'store',
    name: 'IRPoint Store',
    path: '/store',
    dioramaTheme: 'jepang',
    category: 'Hardware & Perangkat',
    role: 'Induk usaha · Laptop & perangkat kerja',
    title: 'Perangkat tepat untuk langkah yang lebih besar.',
    intro:
      'Laptop dan perangkat kerja pilihan dengan arahan yang jelas, pengalaman belanja yang nyaman, dan layanan yang dekat.',
    themeColor: '#0c342c',
    services: [
      {
        title: 'Laptop Pilihan',
        desc: 'Unit terkurasi untuk kerja, kuliah, maupun kebutuhan kreatif dengan pengecekan menyeluruh.',
      },
      {
        title: 'Aksesori Kerja',
        desc: 'Pelengkap harian yang awet dan fungsional untuk mendukung produktivitas meja kerja Anda.',
      },
      {
        title: 'Konsultasi Perangkat',
        desc: 'Rekomendasi spesifikasi sesuai anggaran dan alur kerja nyata, tanpa istilah yang membingungkan.',
      },
    ],
    showcaseTitle: 'Katalog Perangkat & Penjualan',
    showcaseSubtitle:
      'Pilihan unit laptop, perangkat kerja, dan paket perlengkapan yang siap digunakan.',
    showcaseItems: [
      {
        id: 'store-laptop-bisnis',
        title: 'Laptop Kerja & Bisnis Terkurasi',
        category: 'Unit Laptop',
        priceOrBadge: 'Siap Pakai',
        description:
          'Unit laptop bisnis dengan pengecekan fisik, baterai, layar, dan performa SSD sebelum diserahkan ke pelanggan.',
        imageUrl: '/assets/papercut/desktop/04_pegunungan_putih_pagoda.webp',
        tags: ['Garansi Toko', 'Pengecekan Penuh', 'Siap Kerja'],
      },
      {
        id: 'store-setup-meja',
        title: 'Paket Periferal & Setup Meja Kerja',
        category: 'Aksesori',
        priceOrBadge: 'Bundling',
        description:
          'Hub USB-C, stand laptop, keyboard, dan perlengkapan kerja harian untuk mendukung produktivitas.',
        imageUrl: '/assets/papercut/desktop/05_jembatan_lengkung_putih.webp',
        tags: ['Ergonomis', 'Plug & Play', 'Awet'],
      },
      {
        id: 'store-upgrade',
        title: 'Upgrade RAM, SSD & Konsultasi Spesifikasi',
        category: 'Layanan Teknis',
        priceOrBadge: 'Custom',
        description:
          'Penyesuaian kapasitas memori, penyimpanan NVMe, dan instalasi sistem bersih sesuai kebutuhan kerja.',
        imageUrl: '/assets/papercut/desktop/06_pohon_daun_merah.webp',
        tags: ['Konsultasi Gratis', 'Optimalisasi', 'Cepat'],
      },
    ],
  },
  {
    id: 'sikuota',
    name: 'Sikuota',
    path: '/sikuota',
    dioramaTheme: 'brazil',
    category: 'Layanan Digital',
    role: 'Part of IRPoint Store · Kuota & QRIS',
    title: 'Kebutuhan digital, selesai dalam beberapa langkah.',
    intro:
      'Kuota dan layanan digital dalam alur yang praktis. Pilih layanan, bayar dengan QRIS, dan proses pesanan melalui chat.',
    themeColor: '#076653',
    services: [
      {
        title: 'Kuota Internet',
        desc: 'Pilihan paket data harian dan bulanan yang jelas nominalnya dan cepat diproses.',
      },
      {
        title: 'Pembayaran QRIS',
        desc: 'Mendukung berbagai aplikasi bank dan e-wallet dengan nominal persis sesuai tagihan.',
      },
      {
        title: 'Pesan Melalui Chat',
        desc: 'Alur pemesanan ringkas langsung dari percakapan tanpa perlu berpindah banyak halaman.',
      },
    ],
    showcaseTitle: 'Katalog Paket Kuota & Layanan Digital',
    showcaseSubtitle:
      'Produk digital harian dengan proses ringkas lewat chat dan pembayaran QRIS.',
    showcaseItems: [
      {
        id: 'sikuota-harian-bulanan',
        title: 'Paket Kuota Internet All Operator',
        category: 'Kuota Data',
        priceOrBadge: 'Proses Instan',
        description:
          'Pilihan paket internet harian, mingguan, hingga bulanan dengan rincian kuota yang transparan.',
        imageUrl: '/assets/sikuota-mascot.webp',
        tags: ['All Operator', 'Nominal Jelas', 'Fast Response'],
      },
      {
        id: 'sikuota-qris-otomatis',
        title: 'Transaksi QRIS Nominal Persis',
        category: 'Pembayaran',
        priceOrBadge: 'QRIS Ready',
        description:
          'Bayar menggunakan aplikasi mobile banking atau e-wallet apa saja dengan kode unik tanpa antri.',
        imageUrl: '/assets/papercut/desktop/04_pegunungan_putih_pagoda.webp',
        tags: ['Semua Bank & E-Wallet', 'Verifikasi Cepat'],
      },
      {
        id: 'sikuota-chat-order',
        title: 'Layanan Pemesanan Langsung Via Chat',
        category: 'Kemudahan',
        priceOrBadge: '24/7 Support',
        description:
          'Cukup kirim kebutuhan paket Anda melalui WhatsApp atau Telegram, pesanan langsung diproses.',
        imageUrl: '/assets/papercut/desktop/02_awan_langit.webp',
        tags: ['WhatsApp', 'Telegram', 'Tanpa Ribet'],
      },
    ],
  },
  {
    id: 'works',
    name: 'IRPoint Works',
    path: '/works',
    dioramaTheme: 'mesir',
    category: 'Studio Teknologi',
    role: 'Part of IRPoint Store · Web & otomasi',
    title: 'Ide yang baik layak dibuat menjadi nyata.',
    intro:
      'Website, otomasi, dan sistem digital yang dirancang bersama kebutuhan bisnis Anda, dengan karakter retro digital yang khas.',
    themeColor: '#2b1e34',
    services: [
      {
        title: 'Website & Sistem',
        desc: 'Company profile hingga aplikasi web khusus yang ringan, rapi, dan mudah dirawat.',
      },
      {
        title: 'Otomasi Bisnis',
        desc: 'Alur kerja otomatis untuk mengurangi tugas berulang dan mempercepat layanan pelanggan.',
      },
      {
        title: 'Integrasi Digital',
        desc: 'Menghubungkan bot, API, dan dashboard internal dalam satu ekosistem yang sinkron.',
      },
    ],
    showcaseTitle: 'Portofolio Proyek & Sistem yang Dibuat',
    showcaseSubtitle:
      'Daftar website, aplikasi web, dan sistem otomasi yang dirancang untuk performa tinggi.',
    showcaseItems: [
      {
        id: 'works-irpoint-ecosystem',
        title: 'IRPoint Store Ecosystem & Admin CMS',
        category: 'Web Platform & CMS',
        priceOrBadge: 'Live · 2026',
        description:
          'Platform multi-brand dengan arsitektur React, SCSS modular, backend NestJS + MySQL, optimasi SEO/AEO/GEO, dan dashboard admin CRUD lengkap.',
        imageUrl: '/assets/papercut/desktop/04_pegunungan_putih_pagoda.webp',
        linkUrl: 'https://irpointstore.com',
        tags: ['React', 'NestJS', 'MySQL', 'SEO / AEO / GEO'],
      },
      {
        id: 'works-chat-automation',
        title: 'Sistem Order Chat & Integrasi Pembayaran QRIS',
        category: 'Otomasi Bisnis',
        priceOrBadge: 'Bot & API',
        description:
          'Otomasi alur pemesanan produk digital melalui chat, validasi nominal pembayaran QRIS, dan pencatatan transaksi real-time.',
        imageUrl: '/assets/papercut/desktop/05_jembatan_lengkung_putih.webp',
        tags: ['Webhook', 'QRIS', 'Telegram / WA Bot'],
      },
      {
        id: 'works-internal-dashboard',
        title: 'Dashboard Operasional & Manajemen Katalog',
        category: 'Custom Web App',
        priceOrBadge: 'Fullstack',
        description:
          'Antarmuka admin ringan untuk mengelola lini usaha, media, inbox pelanggan, dan konten dinamis tanpa perlu ubah kode.',
        imageUrl: '/assets/papercut/desktop/06_pohon_daun_merah.webp',
        tags: ['TypeScript', 'REST API', 'Auth JWT'],
      },
    ],
  },
];

export function getBrandById(id: BrandId): Brand {
  return brands.find((b) => b.id === id) ?? brands[0];
}

const THEME_ROTATION: DioramaTheme[] = ['jepang', 'brazil', 'mesir', 'yunani'];

export function resolveDioramaTheme(brand: Brand, index = 0): DioramaTheme {
  if (brand.dioramaTheme) return brand.dioramaTheme;
  if (brand.id === 'store') return 'jepang';
  if (brand.id === 'sikuota') return 'brazil';
  if (brand.id === 'works') return 'mesir';
  return THEME_ROTATION[index % THEME_ROTATION.length];
}
