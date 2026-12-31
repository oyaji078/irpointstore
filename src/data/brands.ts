export type BrandId = string;
export type DioramaTheme = 'jepang' | 'brazil' | 'mesir' | 'yunani';
export type UnitKey = 'store' | 'sikuota' | 'works' | 'app';

export interface BrandService {
  title: string;
  desc: string;
  iconUrl?: string;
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

export interface BrandFaqItem {
  question: string;
  answer: string;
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
  faqs?: BrandFaqItem[];
}

export interface UnitAssetSet {
  bgDesktop: string;
  bgMobile: string;
  mascot: string;
  emblem: string;
  banner: string;
  props: [string, string];
  serviceIcons: string[];
}

const UNIT_ASSETS: Record<UnitKey, UnitAssetSet> = {
  store: {
    bgDesktop: '/assets/units/irpoint_store/01_bg_desktop_16x9.webp',
    bgMobile: '/assets/units/irpoint_store/02_bg_mobile_9x16.webp',
    mascot: '/assets/units/irpoint_store/08_maskot_irpoint_store.webp',
    emblem: '/assets/units/irpoint_store/09_icon_emblem_1x1.webp',
    banner: '/assets/units/irpoint_store/10_banner_card_16x9.webp',
    props: [
      '/assets/units/irpoint_store/03_prop_laptop_kerja.webp',
      '/assets/units/irpoint_store/04_prop_tas_dan_box_paket.webp',
    ],
    serviceIcons: [
      '/assets/units/irpoint_store/03_prop_laptop_kerja.webp',
      '/assets/units/irpoint_store/05_prop_keyboard_mouse.webp',
      '/assets/units/irpoint_store/06_prop_ssd_ram.webp',
      '/assets/units/irpoint_store/07_prop_barcode_scanner.webp',
    ],
  },
  sikuota: {
    bgDesktop: '/assets/units/sikuota/01_bg_desktop_16x9.webp',
    bgMobile: '/assets/units/sikuota/02_bg_mobile_9x16.webp',
    mascot: '/assets/units/sikuota/08_maskot_sikuota.webp',
    emblem: '/assets/units/sikuota/09_icon_emblem_1x1.webp',
    banner: '/assets/units/sikuota/10_banner_card_16x9.webp',
    props: [
      '/assets/units/sikuota/03_prop_kartu_sim_kuota.webp',
      '/assets/units/sikuota/04_prop_kartu_qris_centang.webp',
    ],
    serviceIcons: [
      '/assets/units/sikuota/03_prop_kartu_sim_kuota.webp',
      '/assets/units/sikuota/04_prop_kartu_qris_centang.webp',
      '/assets/units/sikuota/05_prop_bubble_chat_order.webp',
      '/assets/units/sikuota/06_prop_router_wifi_5g.webp',
    ],
  },
  works: {
    bgDesktop: '/assets/units/irpoint_works/01_bg_desktop_16x9.webp',
    bgMobile: '/assets/units/irpoint_works/02_bg_mobile_9x16.webp',
    mascot: '/assets/units/irpoint_works/08_maskot_irpoint_works.webp',
    emblem: '/assets/units/irpoint_works/09_icon_emblem_1x1.webp',
    banner: '/assets/units/irpoint_works/10_banner_card_16x9.webp',
    props: [
      '/assets/units/irpoint_works/03_prop_blok_kode.webp',
      '/assets/units/irpoint_works/04_prop_gear_webhook.webp',
    ],
    serviceIcons: [
      '/assets/units/irpoint_works/07_prop_browser_terminal.webp',
      '/assets/units/irpoint_works/04_prop_gear_webhook.webp',
      '/assets/units/irpoint_works/05_prop_rak_server_mini.webp',
      '/assets/units/irpoint_works/06_prop_bot_chat_otomasi.webp',
    ],
  },
  app: {
    bgDesktop: '/assets/units/irpoint_app/01_bg_desktop_16x9.webp',
    bgMobile: '/assets/units/irpoint_app/02_bg_mobile_9x16.webp',
    mascot: '/assets/units/irpoint_app/08_maskot_irpoint_app.webp',
    emblem: '/assets/units/irpoint_app/09_icon_emblem_1x1.webp',
    banner: '/assets/units/irpoint_app/10_banner_card_16x9.webp',
    props: [
      '/assets/units/irpoint_app/03_prop_widget_ui.webp',
      '/assets/units/irpoint_app/04_prop_cloud_sync_download.webp',
    ],
    serviceIcons: [
      '/assets/units/irpoint_app/07_prop_mockup_smartphone.webp',
      '/assets/units/irpoint_app/03_prop_widget_ui.webp',
      '/assets/units/irpoint_app/04_prop_cloud_sync_download.webp',
      '/assets/units/irpoint_app/06_prop_lonceng_notifikasi.webp',
    ],
  },
};

export const brands: Brand[] = [
  {
    id: 'store',
    name: 'IRPoint Store',
    path: '/store',
    category: 'Hardware & Perangkat',
    role: 'Induk usaha · Laptop & perangkat kerja',
    title: 'Perangkat tepat untuk langkah yang lebih besar.',
    intro:
      'IRPoint Store menyediakan laptop bisnis terkurasi, aksesori meja kerja, dan layanan upgrade perangkat keras siap pakai dengan pengecekan teknis menyeluruh serta garansi toko.',
    themeColor: '#0c342c',
    dioramaTheme: 'jepang',
    services: [
      {
        title: 'Laptop Pilihan',
        desc: 'Unit terkurasi untuk kerja, kuliah, dan kebutuhan kreatif dengan pengecekan fisik, baterai, serta performa.',
        iconUrl: '/assets/units/irpoint_store/03_prop_laptop_kerja.webp',
      },
      {
        title: 'Aksesori & Setup Kerja',
        desc: 'Keyboard, mouse, hub, dan pelengkap meja kerja yang ergonomis, awet, dan siap pakai.',
        iconUrl: '/assets/units/irpoint_store/05_prop_keyboard_mouse.webp',
      },
      {
        title: 'Upgrade RAM & SSD',
        desc: 'Penyesuaian kapasitas memori, SSD NVMe, dan konsultasi spesifikasi sesuai anggaran nyata.',
        iconUrl: '/assets/units/irpoint_store/06_prop_ssd_ram.webp',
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
        imageUrl: '/assets/units/irpoint_store/10_banner_card_16x9.webp',
        tags: ['Garansi Toko', 'Pengecekan Penuh', 'Siap Kerja'],
      },
      {
        id: 'store-setup-meja',
        title: 'Paket Periferal & Setup Meja Kerja',
        category: 'Aksesori',
        priceOrBadge: 'Bundling',
        description:
          'Hub USB-C, stand laptop, keyboard, dan mouse nirkabel untuk mendukung produktivitas harian.',
        imageUrl: '/assets/units/irpoint_store/05_prop_keyboard_mouse.webp',
        tags: ['Ergonomis', 'Plug & Play', 'Awet'],
      },
      {
        id: 'store-upgrade',
        title: 'Upgrade RAM, SSD & Konsultasi Spesifikasi',
        category: 'Layanan Teknis',
        priceOrBadge: 'Custom',
        description:
          'Penyesuaian kapasitas memori, penyimpanan NVMe, dan instalasi sistem bersih sesuai kebutuhan kerja.',
        imageUrl: '/assets/units/irpoint_store/06_prop_ssd_ram.webp',
        tags: ['Konsultasi Gratis', 'Optimalisasi', 'Cepat'],
      },
      {
        id: 'store-qc-scanner',
        title: 'Pengecekan Menyeluruh & Garansi Toko',
        category: 'Quality Control',
        priceOrBadge: 'Teruji',
        description:
          'Setiap unit dicatat nomor serinya, diuji baterai dan portnya, serta siap dikirim aman dengan paket rapi.',
        imageUrl: '/assets/units/irpoint_store/07_prop_barcode_scanner.webp',
        tags: ['QC Ketat', 'Packing Aman', 'Garansi'],
      },
    ],
    faqs: [
      {
        question: 'Apa saja produk yang dijual di IRPoint Store?',
        answer:
          'IRPoint Store menjual laptop kerja dan kuliah terkurasi, aksesori meja kerja (keyboard, mouse, USB-C hub), serta layanan upgrade RAM dan SSD NVMe siap pakai.',
      },
      {
        question: 'Apakah setiap laptop di IRPoint Store sudah dicek sebelum dikirim?',
        answer:
          'Ya, seluruh unit melewati pengecekan fisik, kesehatan baterai, layar, port, dan performa penyimpanan serta dilengkapi garansi toko.',
      },
      {
        question: 'Bisakah konsultasi spesifikasi sesuai anggaran terlebih dahulu?',
        answer:
          'Bisa. Tim IRPoint Store membantu merekomendasikan spesifikasi laptop dan perangkat yang paling sesuai dengan kebutuhan kerja dan batas anggaran Anda lewat WhatsApp atau Telegram.',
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
      'Sikuota adalah layanan isi ulang kuota internet, paket data harian/bulanan, dan kebutuhan digital dengan alur pemesanan ringkas lewat chat serta pembayaran QRIS nominal persis.',
    themeColor: '#076653',
    dioramaTheme: 'brazil',
    services: [
      {
        title: 'Kuota Internet',
        desc: 'Pilihan paket data harian dan bulanan all operator yang jelas nominalnya dan cepat diproses.',
        iconUrl: '/assets/units/sikuota/03_prop_kartu_sim_kuota.webp',
      },
      {
        title: 'Pembayaran QRIS',
        desc: 'Mendukung seluruh aplikasi mobile banking dan e-wallet dengan nominal persis sesuai tagihan.',
        iconUrl: '/assets/units/sikuota/04_prop_kartu_qris_centang.webp',
      },
      {
        title: 'Pesan Melalui Chat',
        desc: 'Alur pemesanan ringkas langsung dari percakapan WhatsApp atau Telegram tanpa ribet.',
        iconUrl: '/assets/units/sikuota/05_prop_bubble_chat_order.webp',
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
        imageUrl: '/assets/units/sikuota/10_banner_card_16x9.webp',
        tags: ['All Operator', 'Nominal Jelas', 'Fast Response'],
      },
      {
        id: 'sikuota-qris-otomatis',
        title: 'Transaksi QRIS Nominal Persis',
        category: 'Pembayaran',
        priceOrBadge: 'QRIS Ready',
        description:
          'Bayar menggunakan aplikasi mobile banking atau e-wallet apa saja dengan kode unik tanpa antri.',
        imageUrl: '/assets/units/sikuota/04_prop_kartu_qris_centang.webp',
        tags: ['Semua Bank & E-Wallet', 'Verifikasi Cepat'],
      },
      {
        id: 'sikuota-router-5g',
        title: 'Paket Wi-Fi & Pemesanan Via Chat',
        category: 'Kemudahan',
        priceOrBadge: '24/7 Support',
        description:
          'Cukup kirim kebutuhan paket Anda melalui WhatsApp atau Telegram, pesanan langsung diproses.',
        imageUrl: '/assets/units/sikuota/06_prop_router_wifi_5g.webp',
        tags: ['WhatsApp', 'Telegram', 'Tanpa Ribet'],
      },
      {
        id: 'sikuota-sinyal-5g',
        title: 'Jaringan Stabil & Kuota Harian Cepat',
        category: 'Koneksi 5G',
        priceOrBadge: 'Prioritas',
        description:
          'Paket internet dengan kestabilan sinyal untuk kerja remote, meeting online, dan streaming.',
        imageUrl: '/assets/units/sikuota/07_prop_menara_sinyal_5g.webp',
        tags: ['Sinyal Stabil', 'Harian / Bulanan'],
      },
    ],
    faqs: [
      {
        question: 'Bagaimana cara membeli kuota di Sikuota?',
        answer:
          'Pilih paket kuota yang diinginkan melalui chat WhatsApp atau Telegram, lakukan pembayaran menggunakan QRIS sesuai nominal tagihan, lalu paket langsung diproses.',
      },
      {
        question: 'Metode pembayaran apa saja yang didukung Sikuota?',
        answer:
          'Sikuota mendukung pembayaran QRIS yang dapat dipindai dari seluruh aplikasi mobile banking dan e-wallet di Indonesia.',
      },
      {
        question: 'Berapa lama proses pengisian paket di Sikuota?',
        answer:
          'Setelah pembayaran QRIS terverifikasi, pesanan kuota diproses otomatis dalam hitungan menit dengan konfirmasi langsung di chat.',
      },
    ],
  },
  {
    id: 'works',
    name: 'IRPoint Works',
    path: '/works',
    category: 'Studio Teknologi',
    role: 'Part of IRPoint Store · Web & otomasi',
    title: 'Ide yang baik layak dibuat menjadi nyata.',
    intro:
      'IRPoint Works adalah studio teknologi yang merancang website perusahaan, sistem admin berbasis database, integrasi API/webhook, dan bot otomasi bisnis yang ringan dan terukur.',
    themeColor: '#2b1e34',
    dioramaTheme: 'mesir',
    services: [
      {
        title: 'Website & Sistem Web',
        desc: 'Company profile hingga aplikasi web fullstack dengan dashboard admin yang ringan dan rapi.',
        iconUrl: '/assets/units/irpoint_works/07_prop_browser_terminal.webp',
      },
      {
        title: 'Otomasi & Webhook',
        desc: 'Alur kerja otomatis untuk mempercepat transaksi, notifikasi, dan sinkronisasi data bisnis.',
        iconUrl: '/assets/units/irpoint_works/04_prop_gear_webhook.webp',
      },
      {
        title: 'Integrasi Bot & Server',
        desc: 'Menghubungkan bot WhatsApp/Telegram, API pembayaran, dan database dalam satu sistem sinkron.',
        iconUrl: '/assets/units/irpoint_works/06_prop_bot_chat_otomasi.webp',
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
        imageUrl: '/assets/units/irpoint_works/10_banner_card_16x9.webp',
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
        imageUrl: '/assets/units/irpoint_works/04_prop_gear_webhook.webp',
        tags: ['Webhook', 'QRIS', 'Telegram / WA Bot'],
      },
      {
        id: 'works-internal-dashboard',
        title: 'Dashboard Operasional & Manajemen Katalog',
        category: 'Custom Web App',
        priceOrBadge: 'Fullstack',
        description:
          'Antarmuka admin ringan untuk mengelola lini usaha, media, inbox pelanggan, dan konten dinamis.',
        imageUrl: '/assets/units/irpoint_works/05_prop_rak_server_mini.webp',
        tags: ['TypeScript', 'REST API', 'Auth'],
      },
      {
        id: 'works-bot-automation',
        title: 'Bot Layanan Pelanggan & Notifikasi Otomatis',
        category: 'Bot & Integrasi',
        priceOrBadge: 'Otomatis',
        description:
          'Bot chat untuk respon cepat, pemantauan pesanan, dan sinkronisasi laporan langsung ke admin.',
        imageUrl: '/assets/units/irpoint_works/06_prop_bot_chat_otomasi.webp',
        tags: ['WhatsApp', 'Telegram', 'Real-Time'],
      },
    ],
    faqs: [
      {
        question: 'Layanan apa saja yang dikerjakan oleh IRPoint Works?',
        answer:
          'IRPoint Works mengerjakan pembuatan website company profile, aplikasi web dengan dashboard admin dan database, integrasi API/QRIS, serta bot otomasi WhatsApp dan Telegram.',
      },
      {
        question: 'Apakah website buatan IRPoint Works sudah mendukung SEO, AEO, dan GEO?',
        answer:
          'Ya, setiap proyek dirancang dengan struktur semantik HTML, metadata lengkap, sitemap, llms.txt, dan skema JSON-LD agar mudah dirayapi mesin pencari dan AI.',
      },
      {
        question: 'Bagaimana alur kerja sama pembuatan sistem di IRPoint Works?',
        answer:
          'Proses dimulai dari diskusi kebutuhan bisnis, penyusunan rancangan teknis, pengembangan bertahap, pengujian, hingga deployment dan pendampingan.',
      },
    ],
  },
  {
    id: 'app',
    name: 'IRPoint APP',
    path: '/app',
    category: 'Aplikasi & Produk Digital',
    role: 'Part of IRPoint Store · Mobile & Web App',
    title: 'Aplikasi ringan yang siap dipakai setiap hari.',
    intro:
      'IRPoint APP mengembangkan aplikasi mobile, web app interaktif, dan perangkat lunak siap pakai yang ringan, sinkron ke cloud, dan mudah digunakan oleh tim maupun pelanggan.',
    themeColor: '#1e3a5f',
    dioramaTheme: 'yunani',
    services: [
      {
        title: 'Aplikasi Mobile & Web App',
        desc: 'Aplikasi modern yang responsif di Android maupun desktop dengan pengalaman pengguna yang nyaman.',
        iconUrl: '/assets/units/irpoint_app/07_prop_mockup_smartphone.webp',
      },
      {
        title: 'Antarmuka Widget Modern',
        desc: 'Desain UI modular dengan kartu statistik, kontrol cepat, dan navigasi yang intuitif.',
        iconUrl: '/assets/units/irpoint_app/03_prop_widget_ui.webp',
      },
      {
        title: 'Cloud Sync & Notifikasi',
        desc: 'Sinkronisasi data aman ke cloud dan notifikasi real-time agar aktivitas tim tetap terpantau.',
        iconUrl: '/assets/units/irpoint_app/04_prop_cloud_sync_download.webp',
      },
    ],
    showcaseTitle: 'Produk Aplikasi & Modul Digital',
    showcaseSubtitle:
      'Solusi aplikasi siap pakai dan pengembangan aplikasi khusus untuk bisnis Anda.',
    showcaseItems: [
      {
        id: 'app-mobile-suite',
        title: 'Aplikasi Operasional & Kasir Ringan',
        category: 'Mobile & Web App',
        priceOrBadge: 'Cloud Ready',
        description:
          'Aplikasi pencatatan transaksi, stok, dan laporan harian yang sinkron otomatis antar perangkat.',
        imageUrl: '/assets/units/irpoint_app/10_banner_card_16x9.webp',
        tags: ['Android & Web', 'Cloud Sync', 'Ringan'],
      },
      {
        id: 'app-widget-dashboard',
        title: 'Modul Widget & Notifikasi Real-Time',
        category: 'UI & Sistem',
        priceOrBadge: 'Modular',
        description:
          'Komponen antarmuka siap pakai dengan notifikasi instan untuk memantau pesanan dan aktivitas pelanggan.',
        imageUrl: '/assets/units/irpoint_app/06_prop_lonceng_notifikasi.webp',
        tags: ['Realtime', 'Modular UI', 'Responsif'],
      },
      {
        id: 'app-verified-release',
        title: 'Rilis Aplikasi Terkelola & Maintenance',
        category: 'Layanan App',
        priceOrBadge: 'Support Aktif',
        description:
          'Pendampingan rilis, pembaruan fitur berkala, dan optimasi performa aplikasi jangka panjang.',
        imageUrl: '/assets/units/irpoint_app/05_prop_verified_rating.webp',
        tags: ['Verified', 'Update Berkala', 'Aman'],
      },
      {
        id: 'app-cloud-sync',
        title: 'Sinkronisasi Cloud & Akses Multi-Perangkat',
        category: 'Cloud Sync',
        priceOrBadge: 'Terhubung',
        description:
          'Data aplikasi tersimpan aman dan tersinkron otomatis antara smartphone Android dan web desktop.',
        imageUrl: '/assets/units/irpoint_app/04_prop_cloud_sync_download.webp',
        tags: ['Cloud Backup', 'Cepat', 'Multi-Device'],
      },
    ],
    faqs: [
      {
        question: 'Apa fokus utama dari IRPoint APP?',
        answer:
          'IRPoint APP berfokus pada pengembangan aplikasi mobile, web app, dan tools digital siap pakai dengan antarmuka modern, sinkronisasi cloud, dan notifikasi real-time.',
      },
      {
        question: 'Apakah IRPoint APP menerima pembuatan aplikasi khusus bisnis?',
        answer:
          'Ya, tersedia modul aplikasi siap pakai sekaligus penyesuaian fitur dan integrasi sesuai alur operasional bisnis Anda.',
      },
      {
        question: 'Bagaimana dukungan pembaruan aplikasi di IRPoint APP?',
        answer:
          'Setiap aplikasi mendapatkan dukungan pembaruan berkala, optimasi performa di perangkat mobile maupun desktop, dan pemeliharaan sistem cloud.',
      },
    ],
  },
];

export function getBrandById(id: BrandId): Brand {
  return brands.find((b) => b.id === id) ?? brands[0];
}

export function resolveUnitKey(brand: Brand, index = 0): UnitKey {
  const id = brand.id.toLowerCase();
  const name = brand.name.toLowerCase();
  if (id === 'store' || name.includes('store')) return 'store';
  if (id === 'sikuota' || name.includes('sikuota') || name.includes('kuota')) return 'sikuota';
  if (id === 'works' || name.includes('works')) return 'works';
  if (id === 'app' || name.includes('app')) return 'app';
  const order: UnitKey[] = ['store', 'sikuota', 'works', 'app'];
  return order[index % order.length];
}

export function getUnitAssets(unitKey: UnitKey): UnitAssetSet {
  return UNIT_ASSETS[unitKey];
}

const THEME_ROTATION: DioramaTheme[] = ['jepang', 'brazil', 'mesir', 'yunani'];

export function resolveDioramaTheme(brand: Brand, index = 0): DioramaTheme {
  if (brand.dioramaTheme) return brand.dioramaTheme;
  const key = resolveUnitKey(brand, index);
  if (key === 'store') return 'jepang';
  if (key === 'sikuota') return 'brazil';
  if (key === 'works') return 'mesir';
  if (key === 'app') return 'yunani';
  return THEME_ROTATION[index % THEME_ROTATION.length];
}
