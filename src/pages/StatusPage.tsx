import { Link } from 'react-router-dom';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const STATUS_MESSAGES: Record<
  number,
  { badge: string; title: string; desc: string; accent: string }
> = {
  403: {
    badge: 'AKSES TERBATAS',
    title: 'Akses ke halaman ini dibatasi.',
    desc: 'Anda tidak memiliki izin untuk membuka sumber daya ini. Jika ini adalah kesalahan, kembali ke beranda atau hubungi admin.',
    accent: '#b91c1c',
  },
  404: {
    badge: 'TIDAK DITEMUKAN',
    title: 'Halaman yang Anda cari tidak tersedia.',
    desc: 'Tautan mungkin sudah berpindah, dihapus, atau alamat URL belum tepat. Jelajahi beranda atau peta situs kami.',
    accent: '#0c342c',
  },
  500: {
    badge: 'GANGGUAN SERVER',
    title: 'Terjadi kendala sementara pada layanan.',
    desc: 'Sistem sedang memulihkan koneksi. Silakan muat ulang halaman beberapa saat lagi atau kembali ke beranda.',
    accent: '#7c2d12',
  },
};

export function StatusPage({ code }: { code: number }) {
  const info = STATUS_MESSAGES[code] ?? STATUS_MESSAGES[404];

  useDocumentMeta({
    title: `${code} — IRPoint Store`,
    description: info.title,
    path: `/${code}`,
    themeColor: info.accent,
    noIndex: true,
  });

  return (
    <main className="status-page">
      <div className="status-page__bg" aria-hidden="true">
        <img
          className="status-page__mountains"
          src="/assets/papercut/desktop/04_pegunungan_putih_pagoda.webp"
          alt=""
        />
        <img
          className="status-page__mist"
          src="/assets/papercut/desktop/07_kabut_depan_bawah.webp"
          alt=""
        />
      </div>

      <div className="shell status-page__wrap">
        <article className="status-page__card">
          <div className="status-page__top">
            <span className="status-page__monogram">IR</span>
            <span
              className="status-page__pill"
              style={{ background: info.accent }}
            >
              {info.badge}
            </span>
          </div>

          <strong className="status-page__code" style={{ color: info.accent }}>
            {code}
          </strong>
          <h1>{info.title}</h1>
          <p className="status-page__desc">{info.desc}</p>

          <div className="status-page__actions">
            <Link className="btn btn--primary" to="/">
              Kembali ke Beranda ↗
            </Link>
            <Link className="btn btn--outline" to="/peta-situs">
              Peta Situs
            </Link>
            {code === 500 && (
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => window.location.reload()}
              >
                Muat Ulang
              </button>
            )}
          </div>
        </article>
      </div>
    </main>
  );
}
