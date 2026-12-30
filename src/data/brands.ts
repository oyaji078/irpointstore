export type BrandId = 'store' | 'sikuota' | 'works';

export interface BrandService {
  title: string;
  desc: string;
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
  services: BrandService[];
}

export const brands: Brand[] = [
  {
    id: 'store',
    name: 'IRPoint Store',
    path: '/irpoint-store',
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
  },
  {
    id: 'sikuota',
    name: 'Sikuota',
    path: '/sikuota',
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
  },
  {
    id: 'works',
    name: 'IRPoint Works',
    path: '/irpoint-works',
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
  },
];

export function getBrandById(id: BrandId): Brand {
  return brands.find((b) => b.id === id) ?? brands[0];
}
