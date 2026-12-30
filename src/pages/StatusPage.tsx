import { Link } from 'react-router-dom';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const STATUS_MESSAGES: Record<number, { title: string; desc: string }> = {
  403: {
    title: 'Akses ke halaman ini dibatasi.',
    desc: 'Anda tidak memiliki izin untuk membuka sumber daya ini.',
  },
  404: {
    title: 'Halaman yang Anda cari tidak ditemukan.',
    desc: 'Periksa kembali tautan yang dituju atau kembali ke beranda IRPoint.',
  },
  500: {
    title: 'Ada gangguan sementara pada layanan.',
    desc: 'Silakan muat ulang beberapa saat lagi atau hubungi tim kami.',
  },
};

export function StatusPage({ code }: { code: number }) {
  const info = STATUS_MESSAGES[code] ?? STATUS_MESSAGES[404];

  useDocumentMeta({
    title: `${code} — IRPoint`,
    description: info.title,
    path: `/${code}`,
    themeColor: '#0c342c',
    noIndex: true,
  });

  return (
    <main className="status-page shell">
      <p className="eyebrow">IRPOINT / STATUS {code}</p>
      <strong>{code}</strong>
      <h1>{info.title}</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24, maxWidth: 460 }}>
        {info.desc}
      </p>
      <Link className="btn btn--primary" to="/">
        Kembali ke beranda ↗
      </Link>
    </main>
  );
}
