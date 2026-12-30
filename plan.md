# Desain & Arsitektur Redesign — IRPoint Ecosystem (Paper-Cut Edition)

> Dokumen desain ini disusun untuk di-review dan di-ACC terlebih dahulu sebelum rombak kode & aset dijalankan.

---

## 1. Ringkasan Perubahan Utama

1. **Rombak Total ke Gaya 3D Paper-Cut Layered**:
   - Mengadaptasi visual referensi paper-cut (lapisan kertas bertumpuk, bayangan lembut berjenjang, awan spiral 3D, pegunungan bertingkat, cakram matahari/orbit, jembatan lengkung, dan dedaunan).
   - Seluruh warna elemen paper-cut disesuaikan dengan palet masing-masing usaha (bukan merah-putih polos), sehingga **IRPoint Store**, **Sikuota**, dan **IRPoint Works** terasa satu keluarga namun punya karakter warna tegas.
   - Seluruh aset PNG berat (termasuk `maskotir.png` ~1 MB & 7 aset di `aset_desain_papercut.zip` ~13,3 MB) dikonversi ke **`.webp`** dan dioptimasi ukurannya (>85% lebih ringan).

2. **Navbar & Wizard di Tengah (Tanpa Menu Ganda & Tanpa "← Kembali")**:
   - **Kiri**: Monogram `IR` + teks **`IRPoint`** (klik menuju `/`).
   - **Tengah**: **Wizard Switcher** (`IRPoint Store` · `Sikuota` · `IRPoint Works`) diletakkan **tepat di tengah navbar** sebagai kontrol utama perpindahan usaha. **Tidak ada** menu navbar teks yang menduplikasi 3 link usaha tersebut, dan **tidak ada** tulisan `← Kembali`.
   - **Kanan**: 1 tombol aksi ringkas **`Hubungi Kami`** (menuju `#kontak`).

3. **Orbit Maskot: Garis Diam, Teks Mengalir di Jalur Berbeda**:
   - **3 garis lintasan orbit elips TETAP DIAM (statis)** dengan sudut kemiringan berbeda (`-18deg`, `14deg`, `44deg`) agar tidak berada di satu jalur yang sama.
   - **Tulisannya yang bergerak menyusuri lintasan garis orbit** (via SVG `<textPath>` / animasi `startOffset` halus), bukan garisnya yang berputar.
   - Penulisan memakai **Capitalize Each Word**: `IRPoint Store`, `Sikuota`, `IRPoint Works` (bukan ALL CAPS).

4. **Section "Temukan Yang Anda Butuhkan" (Card Besar, Hover Beda Warna, Scroll Animation)**:
   - Kartu dibuat **besar dan lega** (`min-height: 410px` di desktop, padding `32px`), bertekstur layer paper-cut bertingkat.
   - **Warna hover berbeda per usaha**:
     - `IRPoint Store`: aksen **Emerald & Antique Gold** (`#0C342C` / `#D4A64A`).
     - `Sikuota`: aksen **Teal & Electric Lime** (`#076653` / `#E3EF26`).
     - `IRPoint Works`: aksen **Deep Plum & Retro Amber** (`#2B1E34` / `#F3A66B`).
   - **Animasi scroll**: parallax kedalaman antar lapisan paper-cut + staggered card reveal berurutan (`0ms`, `120ms`, `240ms`).

5. **Keseragaman Layout Brand & Pelambatan Animasi**:
   - Layout halaman `IRPoint Store`, `Sikuota`, dan `IRPoint Works` **disamakan 100%** (struktur hero 2 kolom, visual card paper-cut, grid 3 layanan, dan section kontak).
   - Animasi di `Sikuota` dan `IRPoint Works` (floating maskot SIM, kursor terminal, transisi hover) **diperlambat dan dihaluskan** (`6s–7s ease-in-out`, kursor `1.2s` fade lembut).

6. **Perbaikan Bug `<ScrollTop>` / `useEffect` & Pembersihan**:
   - Semua `useEffect` wajib memakai block body `{ ... }` dan cleanup yang valid agar error `useEffect must not return anything besides a function` / `destroy is not a function` tidak muncul lagi.
   - `.edge-test*` sudah dihapus; aset template mati (`avatar-*`, `icon-*`) akan dibersihkan; Tailwind CSS v4 dihapus karena tidak dipakai agar bundle CSS ringan.

---

## 2. Pembagian Warna Global & per Unit Usaha

Menggunakan **3-tier token** (Sass `_tokens.scss` → CSS `:root` global → `[data-brand]` per usaha).

### 2.1 Global Neutral & Umbrella (`IRPoint`)

| Token CSS | Nilai | Kegunaan |
|---|---|---|
| `--surface-paper` | `#F7F5F0` | Latar utama kertas marmer hangat |
| `--surface-card` | `#FFFFFF` | Permukaan kartu utama |
| `--surface-layer` | `#ECE7DC` | Lapisan kertas kedua (shadow/band) |
| `--text-primary` | `#11211D` | Teks utama (obsidian pine) |
| `--text-secondary` | `#4A5D57` | Teks deskripsi & label |
| `--border-paper` | `rgba(17, 33, 29, 0.12)` | Garis tepi potongan kertas |
| `--shadow-paper-sm` | `0 6px 16px rgba(12, 52, 44, 0.08)` | Elevasi kartu ringan |
| `--shadow-paper-lg` | `0 22px 48px rgba(12, 52, 44, 0.14)` | Elevasi layer hero / hover |
| `--umbrella-dark` | `#0C342C` | Warna dasar ekosistem IRPoint |
| `--umbrella-gold` | `#C89B3C` | Aksen emas mahkota maskot |

### 2.2 Warna Khusus per Usaha (`[data-brand]`)

| Token | IRPoint Store (`store`) | Sikuota (`sikuota`) | IRPoint Works (`works`) |
|---|---|---|---|
| **Karakter** | Premium, solid (Emerald + Gold) | Segar, praktis (Teal + Lime resmi) | Kreatif, retro-modern (Plum + Amber) |
| `--brand-bg` | `#F6F4EE` | `#F1F7F4` | `#FAF4EE` |
| `--brand-layer` | `#E6E2D6` | `#DFEDE6` | `#F0E1D4` |
| `--brand-dark` | `#0C342C` | `#0C342C` | `#2B1E34` |
| `--brand-primary` | `#145946` | `#076653` | `#4A3359` |
| `--brand-accent` | `#D4A64A` | `#E3EF26` | `#F3A66B` |
| `--brand-accent-ink` | `#0C342C` | `#0C342C` | `#2B1E34` |
| `--brand-hover-bg` | `#0F3D33` | `#076653` | `#2B1E34` |
| `--brand-hover-ink` | `#F7F5F0` | `#FFFFFF` | `#FAF4EE` |

---

## 3. Tata Letak Desktop & Mobile (Wireframe)

### 3.1 Desktop (`≥ 1024px`)

```text
+-----------------------------------------------------------------------------+
| [IR] IRPoint         ( [01 IRPoint Store] [02 Sikuota] [03 IRPoint Works] ) |  [Hubungi]
+-----------------------------------------------------------------------------+
|                        ^ Wizard tepat di tengah navbar ^                    |
|                                                                             |
|  HERO (Paper-Cut Layered Backdrop: awan, bukit tipis, cakram cahaya)        |
|  +-----------------------------------+   +-------------------------------+  |
|  | IRPoint · Ekosistem Digital       |   |      3 Lintasan Orbit Diam    |  |
|  | Lebih dekat dengan                |   |   (sudut -18°, +14°, +44°)    |  |
|  | hal yang berguna.                 |   |    Teks mengalir di garis:    |  |
|  |                                   |   |     "IRPoint Store"           |  |
|  | [Jelajahi Usaha]  [Hubungi Kami]  |   |     "Sikuota"                 |  |
|  +-----------------------------------+   |     "IRPoint Works"           |  |
|                                          |      [ Maskot IRPoint ]       |  |
|                                          +-------------------------------+  |
+-----------------------------------------------------------------------------+
|  TEMUKAN YANG ANDA BUTUHKAN (Card Besar 3 Kolom + Paper-Cut Layering)       |
|  +-----------------------+ +-----------------------+ +-------------------+  |
|  | [Layer Paper-Cut Top] | | [Layer Paper-Cut Top] | | [Layer Paper-Cut] |  |
|  | 01 · Hardware         | | 02 · Layanan Digital  | | 03 · Studio Tek   |  |
|  | [Maskot/Mark Besar]   | | [Logo Sikuota/SIM]    | | [Terminal Retro]  |  |
|  | IRPoint Store         | | Sikuota               | | IRPoint Works     |  |
|  | Deskripsi jelas...    | | Deskripsi jelas...    | | Deskripsi jelas...|  |
|  | • Laptop pilihan      | | • Kuota internet      | | • Web & sistem    |  |
|  | • Aksesori kerja      | | • Pembayaran QRIS     | | • Otomasi bisnis  |  |
|  | • Konsultasi          | | • Pesan via chat      | | • Integrasi       |  |
|  | [Jelajahi Store ->]   | | [Jelajahi Sikuota ->] | | [Jelajahi Works->]|  |
|  +-----------------------+ +-----------------------+ +-------------------+  |
|   Hover: Emerald+Gold       Hover: Teal+Lime          Hover: Plum+Amber     |
+-----------------------------------------------------------------------------+
|  TENTANG KAMI (Paper-Cut Band + Layer Pegunungan/Awan di-tint Pine)         |
+-----------------------------------------------------------------------------+
|  KONTAK (Info langsung dari API + Form kirim pesan)                         |
+-----------------------------------------------------------------------------+
```

### 3.2 Mobile (`≤ 767px`)

```text
+-----------------------------------+
| [IR] IRPoint            [Hubungi] |
+-----------------------------------+
| ( IRPoint Store | Sikuota | Works)|  <- Wizard rata tengah, 1 baris rapih
+-----------------------------------+
| Hero Copy (Headline + CTA)        |
| Maskot Stage (orbit teks tetap    |
| terbaca jelas, tidak bertabrakan) |
+-----------------------------------+
| Temukan Yang Anda Butuhkan        |
| [ Card Besar 1: IRPoint Store   ] |
| [ Card Besar 2: Sikuota         ] |
| [ Card Besar 3: IRPoint Works   ] |
+-----------------------------------+
| Tentang Kami                      |
| Kontak                            |
+-----------------------------------+
```

### 3.3 Halaman Unit Usaha (`/irpoint-store`, `/sikuota`, `/irpoint-works`)
Ketiganya memakai **komponen & proporsi layout yang identik** (`BrandPage.tsx`):
1. **Navbar** sama persis (wizard di tengah menandai usaha aktif sesuai warnanya, **tanpa** `← Kembali`).
2. **Brand Hero 2-Kolom** (`[data-brand]`): kiri = badge `Part of IRPoint` + headline + intro + CTA; kanan = **Paper-Cut Visual Stage** (lapisan awan/pegunungan/cakram yang di-tint sesuai warna usaha + maskot/identitas utama dengan animasi floating pelan `6.5s`).
3. **Grid Layanan** (3 kartu seragam tinggi rata, efek elevasi paper-cut halus).
4. **Contact Section** (surface menyesuaikan `--brand-layer`).

---

## 4. Pemakaian & Optimasi Aset (`aset_desain_papercut.zip` + `public/assets/`)

| Aset Asal | Rencana Konversi & Peran |
|---|---|
| `maskotir.png` (1,02 MB) | Konversi ke `maskotir.webp` (~120–160 KB) untuk Hero Home & Store |
| `sikuota-mascot.png` (35 KB) | Konversi ke `sikuota-mascot.webp` (~15 KB) untuk visual Sikuota |
| `01_matahari_merah.png` | Konversi ke `.webp` + CSS filter/mask tint per brand sebagai cakram matahari paper-cut |
| `02_awan_spiral_3d.png` | Konversi ke `.webp` untuk layer awan parallax di Hero & About |
| `03_kawanan_burung.png` | Konversi ke `.webp` untuk aksen detail halus di latar atas |
| `04_pohon_daun_merah.png` | Konversi ke `.webp` + tint warna brand sebagai frame sudut layer |
| `05_pegunungan_putih_pagoda.png` | Konversi ke `.webp` untuk siluet dasar paper-cut |
| `06_jembatan_lengkung_putih.png` | Konversi ke `.webp` untuk aksen transisi section |
| `07_pegunungan_biru_kabut.png` | Konversi ke `.webp` + tint pine/plum/teal untuk band gelap/About |
| `avatar-1..3.jpeg`, `icon-1..9.svg` | **Dihapus** (aset sisa template tidak terpakai) |

---

## 5. Arsitektur SCSS & Frontend (Ringan & Terstruktur)

- **CSS Processor**: **Sass (SCSS) murni** dengan `@use` / `@forward` + CSS Custom Properties (`_tokens.scss`, `_themes.scss`, `_reset.scss`, `_header.scss`, `_wizard.scss`, `_cards.scss`, `_mascot.scss`, `_papercut.scss`, `_contact.scss`, `_brand.scss`). Tailwind CSS v4 dihapus karena tidak dipakai.
- **Request Optimization**:
  - `ContactContext` fetch `/api/config` **1×** dengan `AbortController` dan cache in-memory.
  - `AdminPage` di-load dengan `React.lazy()` + `<Suspense>`.
  - `useReveal` memakai 1 `IntersectionObserver` + scroll parallax ringan berbasis `requestAnimationFrame` (otomatis nonaktif saat `prefers-reduced-motion: reduce`).
- **Keamanan `useEffect`**:
  - Setiap `useEffect` memakai block body `{ ... }` dan cleanup valid (zero `destroy is not a function`).

---

## 6. Status Persetujuan
Menunggu **ACC / revisi** dari Anda pada:
1. Pembagian warna per usaha (`Store` emerald-gold, `Sikuota` teal-lime, `Works` plum-amber)
2. Penempatan Wizard di tengah navbar tanpa menu ganda & tanpa `← Kembali`
3. Konsep orbit garis diam + teks mengalir di 3 jalur berbeda (Capitalize Each Word)
4. Konsep Paper-Cut 3D layered + konversi aset ke `.webp`

Setelah ACC, saya langsung eksekusi konversi aset, rombak SCSS, dan bangun ulang komponennya.
