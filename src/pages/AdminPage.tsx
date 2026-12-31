import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useContact, type SiteConfig } from '../context/ContactContext';
import type { Brand } from '../data/brands';
import { defaultSiteConfig, type FaqItem, type MediaConfig } from '../data/siteConfig';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import {
  IconClose,
  IconDashboard,
  IconEdit,
  IconExternal,
  IconEye,
  IconFaq,
  IconHome,
  IconImage,
  IconLayers,
  IconLogout,
  IconMail,
  IconPhone,
  IconPlus,
  IconShield,
  IconTrash,
} from '../components/AdminIcons';

interface MessageItem {
  id: string;
  name: string;
  contact: string;
  message: string;
  createdAt: string;
}

interface MediaItem {
  id: string;
  mimeType: string;
  bytes: number;
  url: string;
}

interface AdminUserItem {
  username: string;
  createdAt: string;
}

type TabKey =
  | 'overview'
  | 'brands'
  | 'contact'
  | 'home'
  | 'faqs'
  | 'media'
  | 'messages'
  | 'security';

type DetailModal =
  | { type: 'brand'; brand: Brand; index: number }
  | { type: 'faq'; faq: FaqItem; index: number }
  | { type: 'message'; message: MessageItem }
  | { type: 'media'; title: string; url: string; meta: string }
  | null;

const MEDIA_SLOTS: Array<{ key: keyof MediaConfig; label: string; hint: string }> = [
  { key: 'mascotUrl', label: 'Maskot Hero Utama', hint: 'Ditampilkan di tengah matahari beranda' },
  { key: 'storeImageUrl', label: 'Visual IRPoint Store', hint: 'Kartu & halaman detail IRPoint Store' },
  { key: 'sikuotaMascotUrl', label: 'Maskot Sikuota', hint: 'Halaman detail Sikuota' },
  { key: 'sikuotaLogoLightUrl', label: 'Logo Sikuota (Latar Terang)', hint: 'Kartu Sikuota kondisi normal' },
  { key: 'sikuotaLogoDarkUrl', label: 'Logo Sikuota (Latar Gelap)', hint: 'Kartu Sikuota hover & hero gelap' },
];

export default function AdminPage() {
  useDocumentMeta({
    title: 'Dashboard Admin — IRPoint',
    description: 'Panel pengelolaan konten, lini usaha, media, dan kontak IRPoint.',
    path: '/admin',
    themeColor: '#0c342c',
    noIndex: true,
  });

  const { siteConfig, setSiteConfig } = useContact();
  const [token, setToken] = useState(() => sessionStorage.getItem('irpoint_token') || '');
  const [adminUser, setAdminUser] = useState(
    () => sessionStorage.getItem('irpoint_user') || 'admin',
  );
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [tab, setTab] = useState<TabKey>('overview');
  const [editingBrandIdx, setEditingBrandIdx] = useState<number | null>(null);
  const [editingFaqIdx, setEditingFaqIdx] = useState<number | null>(null);
  const [detail, setDetail] = useState<DetailModal>(null);
  const [searchMsg, setSearchMsg] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newUserPass, setNewUserPass] = useState('');
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [storageMode, setStorageMode] = useState<'mysql' | 'local' | null>(null);

  const handleUnauthorized = () => {
    sessionStorage.removeItem('irpoint_token');
    sessionStorage.removeItem('irpoint_user');
    setToken('');
    setStatus('Sesi admin berakhir. Silakan masuk kembali.');
  };

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();
    const headers = { Authorization: `Bearer ${token}` };

    async function loadAdminData() {
      try {
        const [msgRes, mediaRes, userRes, healthRes] = await Promise.all([
          fetch('/api/admin/messages', { headers, signal: controller.signal }),
          fetch('/api/admin/media', { headers, signal: controller.signal }),
          fetch('/api/admin/users', { headers, signal: controller.signal }),
          fetch('/api/health', { signal: controller.signal }),
        ]);
        if (msgRes.status === 401 || mediaRes.status === 401 || userRes.status === 401) {
          handleUnauthorized();
          return;
        }
        if (msgRes.ok) setMessages((await msgRes.json()) as MessageItem[]);
        if (mediaRes.ok) setMediaList((await mediaRes.json()) as MediaItem[]);
        if (userRes.ok) setUsers((await userRes.json()) as AdminUserItem[]);
        if (healthRes.ok) {
          const h = (await healthRes.json()) as { storage?: 'mysql' | 'local' };
          setStorageMode(h.storage ?? null);
        }
      } catch {
        setStatus('API tidak tersedia. Pastikan server Node.js berjalan.');
      }
    }

    loadAdminData();

    return () => {
      controller.abort();
    };
  }, [token]);

  const filteredMessages = useMemo(() => {
    const q = searchMsg.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.contact.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q),
    );
  }, [messages, searchMsg]);

  const login = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const username = String(form.get('username') ?? '').trim();
    const password = String(form.get('password') ?? '');
    if (!/^[a-zA-Z0-9_.-]{3,40}$/.test(username) || !password || password.length > 128) {
      setStatus('Username atau kata sandi tidak valid.');
      return;
    }
    setStatus('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (res.status === 429) {
        setStatus('Terlalu banyak percobaan login. Coba lagi nanti.');
        return;
      }
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { token: string; username: string };
      sessionStorage.setItem('irpoint_token', data.token);
      sessionStorage.setItem('irpoint_user', data.username);
      setAdminUser(data.username);
      setToken(data.token);
      setStatus('');
    } catch {
      setStatus('Username atau kata sandi salah.');
    }
  };

  const logout = () => {
    if (token) {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    sessionStorage.removeItem('irpoint_token');
    sessionStorage.removeItem('irpoint_user');
    setToken('');
    setMessages([]);
    setMediaList([]);
    setUsers([]);
    setStatus('Sesi admin diakhiri.');
  };

  useEffect(() => {
    if (!status || !token) return;
    const timer = window.setTimeout(() => setStatus(''), 4500);
    return () => window.clearTimeout(timer);
  }, [status, token]);

  const persistConfig = async (
    nextConfig: SiteConfig,
    message = 'Perubahan tersimpan ke database.',
  ) => {
    setSaving(true);
    setStatus('');
    try {
      const res = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(nextConfig),
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!res.ok) throw new Error();
      const updated = (await res.json()) as Partial<SiteConfig>;
      setSiteConfig((prev) => ({
        contactMode: updated.contactMode ?? prev.contactMode,
        contact: updated.contact ? { ...prev.contact, ...updated.contact } : prev.contact,
        brandContacts: updated.brandContacts
          ? { ...prev.brandContacts, ...updated.brandContacts }
          : prev.brandContacts,
        hero: updated.hero ? { ...prev.hero, ...updated.hero } : prev.hero,
        about: updated.about ? { ...prev.about, ...updated.about } : prev.about,
        brands:
          Array.isArray(updated.brands) && updated.brands.length > 0
            ? updated.brands
            : prev.brands,
        faqs: Array.isArray(updated.faqs) && updated.faqs.length > 0 ? updated.faqs : prev.faqs,
        media: updated.media ? { ...prev.media, ...updated.media } : prev.media,
      }));
      setStatus(message);
    } catch {
      setStatus('Gagal menyimpan perubahan ke server.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveForm = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await persistConfig(siteConfig);
  };

  const uploadFileToDb = async (file: File): Promise<{ id: string; url: string }> => {
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ''));
      reader.onerror = () => reject(new Error('Read error'));
      reader.readAsDataURL(file);
    });

    const res = await fetch('/api/admin/media', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ mimeType: file.type, base64 }),
    });
    if (!res.ok) throw new Error();
    const created = (await res.json()) as { id: string; url: string };
    setMediaList((prev) => [
      { id: created.id, mimeType: file.type, bytes: file.size, url: created.url },
      ...prev,
    ]);
    return created;
  };

  const handleMediaFile = async (key: keyof MediaConfig, file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      setStatus('Ukuran file maksimal 2 MB.');
      return;
    }
    setUploadingKey(key);
    setStatus('');
    try {
      const { url } = await uploadFileToDb(file);
      const nextConfig: SiteConfig = {
        ...siteConfig,
        media: { ...siteConfig.media, [key]: url },
      };
      await persistConfig(nextConfig, 'Gambar diunggah & disimpan ke database.');
    } catch {
      setStatus('Gagal mengunggah gambar (WebP, PNG, JPG, SVG maks 2 MB).');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleBrandCardImage = async (brandIdx: number, file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      setStatus('Ukuran file maksimal 2 MB.');
      return;
    }
    const uploadId = `brand-${brandIdx}`;
    setUploadingKey(uploadId);
    setStatus('');
    try {
      const { url } = await uploadFileToDb(file);
      const brands = siteConfig.brands.map((b, i) =>
        i === brandIdx ? { ...b, imageUrl: url } : b,
      );
      await persistConfig({ ...siteConfig, brands }, 'Gambar kartu diunggah & disimpan.');
    } catch {
      setStatus('Gagal mengunggah gambar kartu (maks 2 MB).');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleShowcaseItemImage = async (
    brandIdx: number,
    itemIdx: number,
    file: File,
  ) => {
    if (file.size > 2 * 1024 * 1024) {
      setStatus('Ukuran file maksimal 2 MB.');
      return;
    }
    const uploadId = `showcase-${brandIdx}-${itemIdx}`;
    setUploadingKey(uploadId);
    setStatus('');
    try {
      const { url } = await uploadFileToDb(file);
      const brands = siteConfig.brands.map((b, i) => {
        if (i !== brandIdx) return b;
        const items = [...(b.showcaseItems ?? [])];
        if (!items[itemIdx]) return b;
        items[itemIdx] = { ...items[itemIdx], imageUrl: url };
        return { ...b, showcaseItems: items };
      });
      await persistConfig({ ...siteConfig, brands }, 'Foto katalog/proyek diunggah & disimpan.');
    } catch {
      setStatus('Gagal mengunggah foto item (maks 2 MB).');
    } finally {
      setUploadingKey(null);
    }
  };

  const deleteUploadedMedia = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/media/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!res.ok) throw new Error();
      setMediaList((prev) => prev.filter((m) => m.id !== id));
      setStatus('File media dihapus dari database.');
    } catch {
      setStatus('Gagal menghapus file media.');
    }
  };

  const addBusinessUnit = () => {
    const num = siteConfig.brands.length + 1;
    const id = `unit-${Date.now().toString(36)}`;
    const newBrand: Brand = {
      id,
      name: `Lini Usaha ${num}`,
      path: `/usaha-${num}`,
      category: 'Kategori Baru',
      role: 'Part of IRPoint Store · Layanan Baru',
      title: 'Solusi baru dalam ekosistem IRPoint.',
      intro: 'Deskripsi singkat layanan atau produk dari lini usaha baru Anda.',
      themeColor: '#0c342c',
      imageUrl: siteConfig.media.mascotUrl,
      services: [
        { title: 'Layanan Utama', desc: 'Penjelasan layanan utama.' },
        { title: 'Konsultasi', desc: 'Arahan cepat sesuai kebutuhan.' },
      ],
      showcaseTitle: 'Katalog & Portofolio',
      showcaseSubtitle: 'Produk, layanan, dan proyek unggulan kami.',
      showcaseItems: [],
    };
    setSiteConfig({
      ...siteConfig,
      brands: [...siteConfig.brands, newBrand],
      brandContacts: {
        ...siteConfig.brandContacts,
        [id]: {
          whatsapp: '',
          email: '',
          telegram: '',
          instagram: '',
          tiktok: '',
          socialUrl: '',
        },
      },
    });
    setEditingBrandIdx(siteConfig.brands.length);
    setStatus('Lini usaha baru ditambahkan. Edit detail lalu klik Simpan.');
  };

  const addFaqItem = () => {
    const nextFaqs = [
      ...siteConfig.faqs,
      { question: 'Pertanyaan baru?', answer: 'Jawaban singkat dan jelas.' },
    ];
    setSiteConfig({ ...siteConfig, faqs: nextFaqs });
    setEditingFaqIdx(nextFaqs.length - 1);
    setStatus('FAQ baru ditambahkan. Edit lalu klik Simpan.');
  };

  const updatePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ newPassword }),
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!res.ok) throw new Error();
      setNewPassword('');
      setStatus('Kata sandi admin berhasil diperbarui.');
    } catch {
      setStatus('Gagal memperbarui kata sandi (minimal 6 karakter).');
    }
  };

  const createAdminUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ username: newUsername, password: newUserPass }),
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!res.ok) throw new Error();
      const created = (await res.json()) as { username: string };
      setUsers((prev) => [
        ...prev,
        { username: created.username, createdAt: new Date().toISOString() },
      ]);
      setNewUsername('');
      setNewUserPass('');
      setStatus(`Akun @${created.username} berhasil dibuat.`);
    } catch {
      setStatus('Gagal membuat akun (username 3-40 huruf/angka, sandi min 6 karakter).');
    }
  };

  const deleteAdminUser = async (username: string) => {
    try {
      const res = await fetch(`/api/admin/users/${username}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!res.ok) throw new Error();
      setUsers((prev) => prev.filter((u) => u.username !== username));
      setStatus(`Akun @${username} dihapus.`);
    } catch {
      setStatus('Tidak dapat menghapus akun ini.');
    }
  };

  const deleteMessage = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      if (!res.ok) throw new Error();
      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (detail?.type === 'message' && detail.message.id === id) setDetail(null);
      setStatus('Pesan dihapus.');
    } catch {
      setStatus('Gagal menghapus pesan.');
    }
  };

  if (!token) {
    return (
      <main className="admin-login">
        <div className="admin-login__stage" aria-hidden="true">
          <picture className="admin-login__layer admin-login__layer--sun">
            <source
              media="(max-width: 768px)"
              srcSet="/assets/papercut/mobile/01_matahari_merah.webp"
            />
            <img src="/assets/papercut/desktop/01_matahari_merah.webp" alt="" />
          </picture>
          <picture className="admin-login__layer admin-login__layer--clouds">
            <source
              media="(max-width: 768px)"
              srcSet="/assets/papercut/mobile/02_awan_langit.webp"
            />
            <img src="/assets/papercut/desktop/02_awan_langit.webp" alt="" />
          </picture>
          <picture className="admin-login__layer admin-login__layer--mountains">
            <source
              media="(max-width: 768px)"
              srcSet="/assets/papercut/mobile/04_pegunungan_putih_pagoda.webp"
            />
            <img src="/assets/papercut/desktop/04_pegunungan_putih_pagoda.webp" alt="" />
          </picture>
          <picture className="admin-login__layer admin-login__layer--trees">
            <source
              media="(max-width: 768px)"
              srcSet="/assets/papercut/mobile/06_pohon_daun_merah.webp"
            />
            <img src="/assets/papercut/desktop/06_pohon_daun_merah.webp" alt="" />
          </picture>
          <picture className="admin-login__layer admin-login__layer--mist">
            <source
              media="(max-width: 768px)"
              srcSet="/assets/papercut/mobile/07_kabut_depan_bawah.webp"
            />
            <img src="/assets/papercut/desktop/07_kabut_depan_bawah.webp" alt="" />
          </picture>
        </div>

        <section className="admin-login__card" aria-label="Login Admin">
          <div className="admin-login__head">
            <span className="admin-login__monogram" aria-hidden="true">
              IR
            </span>
            <div>
              <p className="eyebrow">IRPOINT · ADMIN CONSOLE</p>
              <h1>Masuk ke dashboard</h1>
            </div>
          </div>

          <form className="admin-login__form" onSubmit={login}>
            <label>
              Username
              <input
                name="username"
                type="text"
                required
                maxLength={40}
                autoComplete="username"
                placeholder="Masukkan username"
              />
            </label>
            <label>
              Kata sandi
              <input
                name="password"
                type="password"
                required
                maxLength={128}
                autoComplete="current-password"
                placeholder="Masukkan kata sandi"
              />
            </label>
            <button className="btn btn--primary" type="submit">
              Masuk ke Konsol ↗
            </button>
          </form>

          {status && (
            <p className="admin-console__toast admin-console__toast--inline" role="status">
              {status}
            </p>
          )}
        </section>
      </main>
    );
  }

  const navItems: Array<{ key: TabKey; label: string; icon: React.ReactNode }> = [
    { key: 'overview', label: 'Dashboard', icon: <IconDashboard /> },
    { key: 'brands', label: 'Lini Usaha', icon: <IconLayers /> },
    { key: 'contact', label: 'Kontak', icon: <IconPhone /> },
    { key: 'home', label: 'Beranda & Pilar', icon: <IconHome /> },
    { key: 'faqs', label: 'Tanya Jawab (AEO)', icon: <IconFaq /> },
    { key: 'media', label: 'Gambar & Media', icon: <IconImage /> },
    { key: 'messages', label: `Pesan Masuk (${messages.length})`, icon: <IconMail /> },
    { key: 'security', label: 'Akun Admin', icon: <IconShield /> },
  ];

  const getBrandImage = (brand: Brand) => {
    if (brand.imageUrl) return brand.imageUrl;
    if (brand.id === 'store') return siteConfig.media.storeImageUrl;
    if (brand.id === 'sikuota') return siteConfig.media.sikuotaMascotUrl;
    return siteConfig.media.mascotUrl;
  };

  return (
    <main className="admin-console shell">
      <div className="admin-console__shell">
        <aside className="admin-console__sidebar">
          <div className="admin-console__brand">
            <span className="admin-console__avatar">IR</span>
            <div>
              <strong>IRPoint Admin</strong>
              <small>
                @{adminUser}
                {storageMode === 'mysql' ? ' · DB MySQL Aktif' : ''}
                {storageMode === 'local' ? ' · Mode Lokal (Non-DB)' : ''}
              </small>
            </div>
          </div>

          <nav className="admin-console__nav" aria-label="Menu dashboard">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                className={
                  tab === item.key
                    ? 'admin-console__nav-item admin-console__nav-item--active'
                    : 'admin-console__nav-item'
                }
                onClick={() => {
                  setTab(item.key);
                  setEditingBrandIdx(null);
                  setEditingFaqIdx(null);
                  setStatus('');
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="admin-console__sidebar-foot">
            <Link to="/" className="btn btn--outline btn--sm">
              <IconExternal />
              <span>Web</span>
            </Link>
            <button type="button" className="btn btn--outline btn--sm" onClick={logout}>
              <IconLogout />
              <span>Keluar</span>
            </button>
          </div>
        </aside>

        <section className="admin-console__main">
          <header className="admin-console__topbar">
            <div>
              <p className="eyebrow">IRPOINT ADMIN DASHBOARD</p>
              <h1>{navItems.find((n) => n.key === tab)?.label}</h1>
            </div>
          </header>

          {status && (
            <div className="admin-console__toast" role="status" aria-live="polite">
              <span>{status}</span>
              <button
                type="button"
                aria-label="Tutup notifikasi"
                onClick={() => setStatus('')}
              >
                <IconClose />
              </button>
            </div>
          )}

          {tab === 'overview' && (
            <div className="admin-console__overview">
              <div className="admin-console__stats">
                <article className="admin-stat">
                  <div className="admin-stat__head">
                    <span>Lini Usaha</span>
                    <IconLayers size={18} />
                  </div>
                  <strong>{siteConfig.brands.length}</strong>
                  <small>Unit bisnis aktif</small>
                </article>
                <article className="admin-stat">
                  <div className="admin-stat__head">
                    <span>Pesan Masuk</span>
                    <IconMail size={18} />
                  </div>
                  <strong>{messages.length}</strong>
                  <small>Inbox tersimpan di DB</small>
                </article>
                <article className="admin-stat">
                  <div className="admin-stat__head">
                    <span>FAQ (AEO)</span>
                    <IconFaq size={18} />
                  </div>
                  <strong>{siteConfig.faqs.length}</strong>
                  <small>Pertanyaan beranda</small>
                </article>
                <article className="admin-stat">
                  <div className="admin-stat__head">
                    <span>Media DB</span>
                    <IconImage size={18} />
                  </div>
                  <strong>{mediaList.length}</strong>
                  <small>Asset diunggah</small>
                </article>
              </div>

              <div className="admin-console__panel">
                <div className="admin-table-head">
                  <h2>Daftar Lini Usaha</h2>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => {
                      setTab('brands');
                      addBusinessUnit();
                    }}
                  >
                    <IconPlus />
                    <span>Tambah Usaha</span>
                  </button>
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Usaha</th>
                        <th>Kategori</th>
                        <th>URL</th>
                        <th>Layanan</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {siteConfig.brands.map((brand, idx) => (
                        <tr key={brand.id}>
                          <td>
                            <div className="admin-table__brand">
                              <img src={getBrandImage(brand)} alt="" />
                              <div>
                                <strong>{brand.name}</strong>
                                <small>{brand.role}</small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="admin-badge">{brand.category}</span>
                          </td>
                          <td>
                            <code>{brand.path}</code>
                          </td>
                          <td>{brand.services.length} item</td>
                          <td>
                            <div className="admin-table__actions">
                              <button
                                type="button"
                                className="admin-icon-btn"
                                title="Detail"
                                onClick={() => setDetail({ type: 'brand', brand, index: idx })}
                              >
                                <IconEye />
                              </button>
                              <button
                                type="button"
                                className="admin-icon-btn"
                                title="Edit"
                                onClick={() => {
                                  setTab('brands');
                                  setEditingBrandIdx(idx);
                                }}
                              >
                                <IconEdit />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="admin-console__panel">
                <div className="admin-table-head">
                  <h2>Pesan Masuk Terbaru</h2>
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() => setTab('messages')}
                  >
                    Lihat Semua
                  </button>
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Pengirim</th>
                        <th>Kontak</th>
                        <th>Pesan</th>
                        <th>Tanggal</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {messages.length === 0 && (
                        <tr>
                          <td colSpan={5} className="admin-table__empty">
                            Belum ada pesan masuk.
                          </td>
                        </tr>
                      )}
                      {messages.slice(0, 5).map((m) => (
                        <tr key={m.id}>
                          <td>
                            <strong>{m.name}</strong>
                          </td>
                          <td>{m.contact}</td>
                          <td className="admin-table__truncate">{m.message}</td>
                          <td>{new Date(m.createdAt).toLocaleDateString('id-ID')}</td>
                          <td>
                            <div className="admin-table__actions">
                              <button
                                type="button"
                                className="admin-icon-btn"
                                title="Lihat detail"
                                onClick={() => setDetail({ type: 'message', message: m })}
                              >
                                <IconEye />
                              </button>
                              <button
                                type="button"
                                className="admin-icon-btn admin-icon-btn--danger"
                                title="Hapus"
                                onClick={() => deleteMessage(m.id)}
                              >
                                <IconTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'brands' && (
            <div className="admin-console__panel">
              <div className="admin-table-head">
                <h2>Tabel Lini Usaha ({siteConfig.brands.length})</h2>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={addBusinessUnit}
                >
                  <IconPlus />
                  <span>Tambah Lini Usaha</span>
                </button>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Unit Usaha</th>
                      <th>Kategori</th>
                      <th>Path</th>
                      <th>Layanan</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {siteConfig.brands.map((brand, bIdx) => (
                      <tr key={brand.id}>
                        <td>
                          <div className="admin-table__brand">
                            <img src={getBrandImage(brand)} alt="" />
                            <div>
                              <strong>{brand.name}</strong>
                              <small>{brand.role}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="admin-badge">{brand.category}</span>
                        </td>
                        <td>
                          <code>{brand.path}</code>
                        </td>
                        <td>{brand.services.length} layanan</td>
                        <td>
                          <div className="admin-table__actions">
                            <button
                              type="button"
                              className="admin-icon-btn"
                              title="Detail"
                              onClick={() => setDetail({ type: 'brand', brand, index: bIdx })}
                            >
                              <IconEye />
                            </button>
                            <button
                              type="button"
                              className="admin-icon-btn"
                              title="Edit"
                              onClick={() =>
                                setEditingBrandIdx(editingBrandIdx === bIdx ? null : bIdx)
                              }
                            >
                              <IconEdit />
                            </button>
                            {siteConfig.brands.length > 1 && (
                              <button
                                type="button"
                                className="admin-icon-btn admin-icon-btn--danger"
                                title="Hapus"
                                onClick={async () => {
                                  const next = {
                                    ...siteConfig,
                                    brands: siteConfig.brands.filter((_, i) => i !== bIdx),
                                  };
                                  setEditingBrandIdx(null);
                                  await persistConfig(next, `${brand.name} dihapus.`);
                                }}
                              >
                                <IconTrash />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {editingBrandIdx !== null && siteConfig.brands[editingBrandIdx] && (
                <div
                  className="admin-modal-backdrop"
                  onClick={() => setEditingBrandIdx(null)}
                >
                  <form
                    className="admin-modal admin-modal--wide admin-console__editor"
                    onSubmit={handleSaveForm}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {(() => {
                      const bIdx = editingBrandIdx;
                      const brand = siteConfig.brands[bIdx];
                      return (
                        <>
                          <div className="admin-modal__head">
                            <h3>Edit Lini Usaha: {brand.name}</h3>
                            <button
                              type="button"
                              className="admin-icon-btn"
                              onClick={() => setEditingBrandIdx(null)}
                            >
                              <IconClose />
                            </button>
                          </div>

                        <div className="admin-console__grid-2">
                          <label>
                            Nama Usaha
                            <input
                              value={brand.name}
                              onChange={(e) => {
                                const brands = siteConfig.brands.map((b, i) =>
                                  i === bIdx ? { ...b, name: e.target.value } : b,
                                );
                                setSiteConfig({ ...siteConfig, brands });
                              }}
                            />
                          </label>
                          <label>
                            URL Path
                            <input
                              value={brand.path}
                              onChange={(e) => {
                                const raw = e.target.value.startsWith('/')
                                  ? e.target.value
                                  : `/${e.target.value}`;
                                const brands = siteConfig.brands.map((b, i) =>
                                  i === bIdx ? { ...b, path: raw } : b,
                                );
                                setSiteConfig({ ...siteConfig, brands });
                              }}
                            />
                          </label>
                          <label>
                            Kategori
                            <input
                              value={brand.category}
                              onChange={(e) => {
                                const brands = siteConfig.brands.map((b, i) =>
                                  i === bIdx ? { ...b, category: e.target.value } : b,
                                );
                                setSiteConfig({ ...siteConfig, brands });
                              }}
                            />
                          </label>
                          <label>
                            Tema Diorama Hero
                            <select
                              value={brand.dioramaTheme ?? ''}
                              onChange={(e) => {
                                const val = e.target.value as
                                  | ''
                                  | 'jepang'
                                  | 'brazil'
                                  | 'mesir'
                                  | 'yunani';
                                const brands = siteConfig.brands.map((b, i) =>
                                  i === bIdx
                                    ? { ...b, dioramaTheme: val || undefined }
                                    : b,
                                );
                                setSiteConfig({ ...siteConfig, brands });
                              }}
                            >
                              <option value="">Otomatis sesuai urutan usaha</option>
                              <option value="jepang">Jepang (Pagoda &amp; Pohon Merah)</option>
                              <option value="brazil">Brazil (Sugarloaf &amp; Monstera)</option>
                              <option value="mesir">Mesir (Piramida, Sphinx &amp; Gurun)</option>
                              <option value="yunani">Yunani (Parthenon, Santorini &amp; Ombak)</option>
                            </select>
                          </label>
                          <label>
                            Peran / Subjudul
                            <input
                              value={brand.role}
                              onChange={(e) => {
                                const brands = siteConfig.brands.map((b, i) =>
                                  i === bIdx ? { ...b, role: e.target.value } : b,
                                );
                                setSiteConfig({ ...siteConfig, brands });
                              }}
                            />
                          </label>
                        </div>

                        <label>
                          Headline Halaman
                          <input
                            value={brand.title}
                            onChange={(e) => {
                              const brands = siteConfig.brands.map((b, i) =>
                                i === bIdx ? { ...b, title: e.target.value } : b,
                              );
                              setSiteConfig({ ...siteConfig, brands });
                            }}
                          />
                        </label>

                        <label>
                          Gambar Kartu &amp; Visual (URL atau Unggah)
                          <div className="admin-console__inline-inputs">
                            <input
                              value={brand.imageUrl ?? ''}
                              onChange={(e) => {
                                const brands = siteConfig.brands.map((b, i) =>
                                  i === bIdx ? { ...b, imageUrl: e.target.value } : b,
                                );
                                setSiteConfig({ ...siteConfig, brands });
                              }}
                              placeholder="Kosongkan untuk pakai visual bawaan"
                            />
                            <label className="btn btn--outline btn--sm">
                              {uploadingKey === `brand-${bIdx}`
                                ? 'Mengunggah...'
                                : 'Unggah Gambar'}
                              <input
                                type="file"
                                accept="image/webp,image/png,image/jpeg,image/svg+xml"
                                hidden
                                disabled={uploadingKey === `brand-${bIdx}`}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleBrandCardImage(bIdx, file);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                          </div>
                        </label>

                        <label>
                          Deskripsi Usaha
                          <textarea
                            rows={2}
                            value={brand.intro}
                            onChange={(e) => {
                              const brands = siteConfig.brands.map((b, i) =>
                                i === bIdx ? { ...b, intro: e.target.value } : b,
                              );
                              setSiteConfig({ ...siteConfig, brands });
                            }}
                          />
                        </label>

                        <div className="admin-table-head">
                          <strong>Daftar Layanan ({brand.services.length})</strong>
                          <button
                            type="button"
                            className="btn btn--outline btn--sm"
                            onClick={() => {
                              const brands = siteConfig.brands.map((b, i) =>
                                i === bIdx
                                  ? {
                                      ...b,
                                      services: [
                                        ...b.services,
                                        { title: 'Layanan Baru', desc: 'Deskripsi layanan.' },
                                      ],
                                    }
                                  : b,
                              );
                              setSiteConfig({ ...siteConfig, brands });
                            }}
                          >
                            <IconPlus />
                            <span>Tambah Layanan</span>
                          </button>
                        </div>

                        <div className="admin-console__services-edit">
                          {brand.services.map((svc, sIdx) => (
                            <div key={sIdx} className="admin-console__subcard">
                              <label>
                                Layanan 0{sIdx + 1}
                                <input
                                  value={svc.title}
                                  onChange={(e) => {
                                    const brands = siteConfig.brands.map((b, i) => {
                                      if (i !== bIdx) return b;
                                      const services = b.services.map((s, si) =>
                                        si === sIdx ? { ...s, title: e.target.value } : s,
                                      );
                                      return { ...b, services };
                                    });
                                    setSiteConfig({ ...siteConfig, brands });
                                  }}
                                />
                              </label>
                              <label>
                                Penjelasan
                                <textarea
                                  rows={2}
                                  value={svc.desc}
                                  onChange={(e) => {
                                    const brands = siteConfig.brands.map((b, i) => {
                                      if (i !== bIdx) return b;
                                      const services = b.services.map((s, si) =>
                                        si === sIdx ? { ...s, desc: e.target.value } : s,
                                      );
                                      return { ...b, services };
                                    });
                                    setSiteConfig({ ...siteConfig, brands });
                                  }}
                                />
                              </label>
                              {brand.services.length > 1 && (
                                <button
                                  type="button"
                                  className="btn btn--outline btn--sm"
                                  onClick={() => {
                                    const brands = siteConfig.brands.map((b, i) =>
                                      i === bIdx
                                        ? {
                                            ...b,
                                            services: b.services.filter((_, si) => si !== sIdx),
                                          }
                                        : b,
                                    );
                                    setSiteConfig({ ...siteConfig, brands });
                                  }}
                                >
                                  <IconTrash />
                                  <span>Hapus</span>
                                </button>
                              )}
                            </div>
                          ))}
                        </div>

                        <div className="admin-console__grid-2">
                          <label>
                            Judul Bagian Katalog / Portofolio
                            <input
                              value={brand.showcaseTitle ?? ''}
                              onChange={(e) => {
                                const brands = siteConfig.brands.map((b, i) =>
                                  i === bIdx ? { ...b, showcaseTitle: e.target.value } : b,
                                );
                                setSiteConfig({ ...siteConfig, brands });
                              }}
                              placeholder="Katalog Produk / Portofolio Proyek"
                            />
                          </label>
                          <label>
                            Subjudul Bagian Katalog / Portofolio
                            <input
                              value={brand.showcaseSubtitle ?? ''}
                              onChange={(e) => {
                                const brands = siteConfig.brands.map((b, i) =>
                                  i === bIdx ? { ...b, showcaseSubtitle: e.target.value } : b,
                                );
                                setSiteConfig({ ...siteConfig, brands });
                              }}
                              placeholder="Penjelasan singkat katalog atau proyek"
                            />
                          </label>
                        </div>

                        <div className="admin-table-head">
                          <strong>
                            Katalog / Portofolio ({(brand.showcaseItems ?? []).length})
                          </strong>
                          <button
                            type="button"
                            className="btn btn--outline btn--sm"
                            onClick={() => {
                              const brands = siteConfig.brands.map((b, i) =>
                                i === bIdx
                                  ? {
                                      ...b,
                                      showcaseItems: [
                                        ...(b.showcaseItems ?? []),
                                        {
                                          id: `item-${Date.now()}`,
                                          title: 'Item / Proyek Baru',
                                          category: brand.category,
                                          priceOrBadge: 'Baru',
                                          description: 'Deskripsi singkat produk, paket, atau proyek.',
                                          imageUrl: '',
                                          linkUrl: '',
                                          tags: [],
                                        },
                                      ],
                                    }
                                  : b,
                              );
                              setSiteConfig({ ...siteConfig, brands });
                            }}
                          >
                            <IconPlus />
                            <span>Tambah Produk / Proyek</span>
                          </button>
                        </div>

                        <div className="admin-console__services-edit">
                          {(brand.showcaseItems ?? []).map((item, itemIdx) => (
                            <div key={item.id || itemIdx} className="admin-console__subcard">
                              <div className="admin-console__grid-2">
                                <label>
                                  Judul Produk / Proyek
                                  <input
                                    value={item.title}
                                    onChange={(e) => {
                                      const brands = siteConfig.brands.map((b, i) => {
                                        if (i !== bIdx) return b;
                                        const showcaseItems = (b.showcaseItems ?? []).map(
                                          (it, idx) =>
                                            idx === itemIdx ? { ...it, title: e.target.value } : it,
                                        );
                                        return { ...b, showcaseItems };
                                      });
                                      setSiteConfig({ ...siteConfig, brands });
                                    }}
                                  />
                                </label>
                                <label>
                                  Kategori
                                  <input
                                    value={item.category}
                                    onChange={(e) => {
                                      const brands = siteConfig.brands.map((b, i) => {
                                        if (i !== bIdx) return b;
                                        const showcaseItems = (b.showcaseItems ?? []).map(
                                          (it, idx) =>
                                            idx === itemIdx
                                              ? { ...it, category: e.target.value }
                                              : it,
                                        );
                                        return { ...b, showcaseItems };
                                      });
                                      setSiteConfig({ ...siteConfig, brands });
                                    }}
                                  />
                                </label>
                                <label>
                                  Harga / Badge / Tahun
                                  <input
                                    value={item.priceOrBadge ?? ''}
                                    onChange={(e) => {
                                      const brands = siteConfig.brands.map((b, i) => {
                                        if (i !== bIdx) return b;
                                        const showcaseItems = (b.showcaseItems ?? []).map(
                                          (it, idx) =>
                                            idx === itemIdx
                                              ? { ...it, priceOrBadge: e.target.value }
                                              : it,
                                        );
                                        return { ...b, showcaseItems };
                                      });
                                      setSiteConfig({ ...siteConfig, brands });
                                    }}
                                    placeholder="Rp ... / Live 2026 / Siap Pakai"
                                  />
                                </label>
                                <label>
                                  Link Detail (Opsional)
                                  <input
                                    type="url"
                                    value={item.linkUrl ?? ''}
                                    onChange={(e) => {
                                      const brands = siteConfig.brands.map((b, i) => {
                                        if (i !== bIdx) return b;
                                        const showcaseItems = (b.showcaseItems ?? []).map(
                                          (it, idx) =>
                                            idx === itemIdx
                                              ? { ...it, linkUrl: e.target.value }
                                              : it,
                                        );
                                        return { ...b, showcaseItems };
                                      });
                                      setSiteConfig({ ...siteConfig, brands });
                                    }}
                                    placeholder="https://..."
                                  />
                                </label>
                              </div>

                              <label>
                                Foto / Preview (URL atau Unggah)
                                <div className="admin-console__inline-inputs">
                                  <input
                                    value={item.imageUrl ?? ''}
                                    onChange={(e) => {
                                      const brands = siteConfig.brands.map((b, i) => {
                                        if (i !== bIdx) return b;
                                        const showcaseItems = (b.showcaseItems ?? []).map(
                                          (it, idx) =>
                                            idx === itemIdx
                                              ? { ...it, imageUrl: e.target.value }
                                              : it,
                                        );
                                        return { ...b, showcaseItems };
                                      });
                                      setSiteConfig({ ...siteConfig, brands });
                                    }}
                                    placeholder="/assets/... atau URL gambar"
                                  />
                                  <label className="btn btn--outline btn--sm">
                                    {uploadingKey === `showcase-${bIdx}-${itemIdx}`
                                      ? 'Mengunggah...'
                                      : 'Unggah Foto'}
                                    <input
                                      type="file"
                                      accept="image/webp,image/png,image/jpeg,image/svg+xml"
                                      hidden
                                      disabled={uploadingKey === `showcase-${bIdx}-${itemIdx}`}
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) handleShowcaseItemImage(bIdx, itemIdx, file);
                                        e.target.value = '';
                                      }}
                                    />
                                  </label>
                                </div>
                              </label>

                              <label>
                                Tag / Teknologi (pisahkan dengan koma)
                                <input
                                  value={(item.tags ?? []).join(', ')}
                                  onChange={(e) => {
                                    const tags = e.target.value
                                      .split(',')
                                      .map((t) => t.trim())
                                      .filter(Boolean);
                                    const brands = siteConfig.brands.map((b, i) => {
                                      if (i !== bIdx) return b;
                                      const showcaseItems = (b.showcaseItems ?? []).map(
                                        (it, idx) => (idx === itemIdx ? { ...it, tags } : it),
                                      );
                                      return { ...b, showcaseItems };
                                    });
                                    setSiteConfig({ ...siteConfig, brands });
                                  }}
                                  placeholder="React, Garansi Toko, QRIS"
                                />
                              </label>

                              <label>
                                Deskripsi
                                <textarea
                                  rows={2}
                                  value={item.description}
                                  onChange={(e) => {
                                    const brands = siteConfig.brands.map((b, i) => {
                                      if (i !== bIdx) return b;
                                      const showcaseItems = (b.showcaseItems ?? []).map(
                                        (it, idx) =>
                                          idx === itemIdx
                                            ? { ...it, description: e.target.value }
                                            : it,
                                      );
                                      return { ...b, showcaseItems };
                                    });
                                    setSiteConfig({ ...siteConfig, brands });
                                  }}
                                />
                              </label>

                              <button
                                type="button"
                                className="btn btn--outline btn--sm"
                                onClick={() => {
                                  const brands = siteConfig.brands.map((b, i) =>
                                    i === bIdx
                                      ? {
                                          ...b,
                                          showcaseItems: (b.showcaseItems ?? []).filter(
                                            (_, idx) => idx !== itemIdx,
                                          ),
                                        }
                                      : b,
                                  );
                                  setSiteConfig({ ...siteConfig, brands });
                                }}
                              >
                                <IconTrash />
                                <span>Hapus Item</span>
                              </button>
                            </div>
                          ))}
                        </div>

                          <div className="admin-modal__foot">
                            <button
                              type="button"
                              className="btn btn--outline"
                              onClick={() => setEditingBrandIdx(null)}
                            >
                              Tutup
                            </button>
                            <button className="btn btn--primary" type="submit" disabled={saving}>
                              {saving ? 'Menyimpan...' : 'Simpan perubahan usaha'}
                            </button>
                          </div>
                        </>
                      );
                    })()}
                  </form>
                </div>
              )}
            </div>
          )}

          {tab === 'contact' && (
            <form className="admin-console__panel" onSubmit={handleSaveForm}>
              <fieldset className="admin-console__fieldset">
                <legend>Mode Pengaturan Kontak</legend>
                <div className="admin-console__grid-2">
                  <label>
                    Distribusi Kontak Lini Usaha
                    <select
                      value={siteConfig.contactMode}
                      onChange={(e) =>
                        setSiteConfig({
                          ...siteConfig,
                          contactMode: e.target.value as 'shared' | 'per-unit',
                        })
                      }
                    >
                      <option value="per-unit">Terpisah per lini usaha (fallback ke utama)</option>
                      <option value="shared">Satu kontak utama untuk semua lini usaha</option>
                    </select>
                  </label>
                </div>
              </fieldset>

              <fieldset className="admin-console__fieldset">
                <legend>Kontak Utama (Beranda / IRPoint)</legend>
                <div className="admin-console__grid-2">
                  <label>
                    WhatsApp (contoh: 6281234567890)
                    <input
                      value={siteConfig.contact.whatsapp}
                      onChange={(e) =>
                        setSiteConfig({
                          ...siteConfig,
                          contact: { ...siteConfig.contact, whatsapp: e.target.value },
                        })
                      }
                      placeholder="628..."
                    />
                  </label>
                  <label>
                    Email
                    <input
                      type="email"
                      value={siteConfig.contact.email}
                      onChange={(e) =>
                        setSiteConfig({
                          ...siteConfig,
                          contact: { ...siteConfig.contact, email: e.target.value },
                        })
                      }
                      placeholder="halo@irpointstore.com"
                    />
                  </label>
                  <label>
                    Telegram (contoh: @irpointstore)
                    <input
                      value={siteConfig.contact.telegram}
                      onChange={(e) =>
                        setSiteConfig({
                          ...siteConfig,
                          contact: { ...siteConfig.contact, telegram: e.target.value },
                        })
                      }
                      placeholder="@username"
                    />
                  </label>
                  <label>
                    Instagram (contoh: @irpointstore)
                    <input
                      value={siteConfig.contact.instagram}
                      onChange={(e) =>
                        setSiteConfig({
                          ...siteConfig,
                          contact: { ...siteConfig.contact, instagram: e.target.value },
                        })
                      }
                      placeholder="@username atau URL"
                    />
                  </label>
                  <label>
                    TikTok (contoh: @irpointstore)
                    <input
                      value={siteConfig.contact.tiktok}
                      onChange={(e) =>
                        setSiteConfig({
                          ...siteConfig,
                          contact: { ...siteConfig.contact, tiktok: e.target.value },
                        })
                      }
                      placeholder="@username atau URL"
                    />
                  </label>
                  <label>
                    Sosial Media Lainnya (URL)
                    <input
                      type="url"
                      value={siteConfig.contact.socialUrl}
                      onChange={(e) =>
                        setSiteConfig({
                          ...siteConfig,
                          contact: { ...siteConfig.contact, socialUrl: e.target.value },
                        })
                      }
                      placeholder="https://..."
                    />
                  </label>
                </div>
              </fieldset>

              {siteConfig.contactMode === 'per-unit' &&
                siteConfig.brands.map((brand) => {
                  const unitContact = siteConfig.brandContacts[brand.id] ?? {
                    whatsapp: '',
                    email: '',
                    telegram: '',
                    instagram: '',
                    tiktok: '',
                    socialUrl: '',
                  };
                  return (
                    <fieldset key={brand.id} className="admin-console__fieldset">
                      <legend>Kontak {brand.name}</legend>
                      <div className="admin-console__grid-2">
                        <label>
                          WhatsApp
                          <input
                            value={unitContact.whatsapp}
                            onChange={(e) =>
                              setSiteConfig({
                                ...siteConfig,
                                brandContacts: {
                                  ...siteConfig.brandContacts,
                                  [brand.id]: {
                                    ...unitContact,
                                    whatsapp: e.target.value,
                                  },
                                },
                              })
                            }
                            placeholder="628..."
                          />
                        </label>
                        <label>
                          Email
                          <input
                            type="email"
                            value={unitContact.email}
                            onChange={(e) =>
                              setSiteConfig({
                                ...siteConfig,
                                brandContacts: {
                                  ...siteConfig.brandContacts,
                                  [brand.id]: {
                                    ...unitContact,
                                    email: e.target.value,
                                  },
                                },
                              })
                            }
                            placeholder={`${brand.id}@irpointstore.com`}
                          />
                        </label>
                        <label>
                          Telegram
                          <input
                            value={unitContact.telegram}
                            onChange={(e) =>
                              setSiteConfig({
                                ...siteConfig,
                                brandContacts: {
                                  ...siteConfig.brandContacts,
                                  [brand.id]: {
                                    ...unitContact,
                                    telegram: e.target.value,
                                  },
                                },
                              })
                            }
                            placeholder="@username"
                          />
                        </label>
                        <label>
                          Instagram
                          <input
                            value={unitContact.instagram}
                            onChange={(e) =>
                              setSiteConfig({
                                ...siteConfig,
                                brandContacts: {
                                  ...siteConfig.brandContacts,
                                  [brand.id]: {
                                    ...unitContact,
                                    instagram: e.target.value,
                                  },
                                },
                              })
                            }
                            placeholder="@username atau URL"
                          />
                        </label>
                        <label>
                          TikTok
                          <input
                            value={unitContact.tiktok}
                            onChange={(e) =>
                              setSiteConfig({
                                ...siteConfig,
                                brandContacts: {
                                  ...siteConfig.brandContacts,
                                  [brand.id]: {
                                    ...unitContact,
                                    tiktok: e.target.value,
                                  },
                                },
                              })
                            }
                            placeholder="@username atau URL"
                          />
                        </label>
                        <label>
                          Sosial Media Lainnya (URL)
                          <input
                            type="url"
                            value={unitContact.socialUrl}
                            onChange={(e) =>
                              setSiteConfig({
                                ...siteConfig,
                                brandContacts: {
                                  ...siteConfig.brandContacts,
                                  [brand.id]: {
                                    ...unitContact,
                                    socialUrl: e.target.value,
                                  },
                                },
                              })
                            }
                            placeholder="https://..."
                          />
                        </label>
                      </div>
                    </fieldset>
                  );
                })}

              <button className="btn btn--primary" type="submit" disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan semua kontak'}
              </button>
            </form>
          )}

          {tab === 'home' && (
            <form className="admin-console__panel" onSubmit={handleSaveForm}>
              <h2 className="admin-console__section-title">Hero Beranda</h2>
              <div className="admin-console__grid-2">
                <label>
                  Eyebrow Hero
                  <input
                    value={siteConfig.hero.eyebrow}
                    onChange={(e) =>
                      setSiteConfig({
                        ...siteConfig,
                        hero: { ...siteConfig.hero, eyebrow: e.target.value },
                      })
                    }
                  />
                </label>
                <label>
                  Judul Awal Hero
                  <input
                    value={siteConfig.hero.titlePrefix}
                    onChange={(e) =>
                      setSiteConfig({
                        ...siteConfig,
                        hero: { ...siteConfig.hero, titlePrefix: e.target.value },
                      })
                    }
                  />
                </label>
                <label>
                  Aksen Judul Hero
                  <input
                    value={siteConfig.hero.titleAccent}
                    onChange={(e) =>
                      setSiteConfig({
                        ...siteConfig,
                        hero: { ...siteConfig.hero, titleAccent: e.target.value },
                      })
                    }
                  />
                </label>
                <label>
                  Tombol Utama / Sekunder
                  <div className="admin-console__inline-inputs">
                    <input
                      value={siteConfig.hero.primaryCta}
                      onChange={(e) =>
                        setSiteConfig({
                          ...siteConfig,
                          hero: { ...siteConfig.hero, primaryCta: e.target.value },
                        })
                      }
                    />
                    <input
                      value={siteConfig.hero.secondaryCta}
                      onChange={(e) =>
                        setSiteConfig({
                          ...siteConfig,
                          hero: { ...siteConfig.hero, secondaryCta: e.target.value },
                        })
                      }
                    />
                  </div>
                </label>
              </div>
              <label>
                Deskripsi Hero
                <textarea
                  rows={3}
                  value={siteConfig.hero.lead}
                  onChange={(e) =>
                    setSiteConfig({
                      ...siteConfig,
                      hero: { ...siteConfig.hero, lead: e.target.value },
                    })
                  }
                />
              </label>

              <div className="admin-table-head">
                <h2 className="admin-console__section-title" style={{ border: 0, padding: 0 }}>
                  Tentang Kami &amp; Pilar ({siteConfig.about.pillars.length})
                </h2>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() =>
                    setSiteConfig({
                      ...siteConfig,
                      about: {
                        ...siteConfig.about,
                        pillars: [
                          ...siteConfig.about.pillars,
                          { title: 'Pilar Baru', desc: 'Deskripsi singkat pilar.' },
                        ],
                      },
                    })
                  }
                >
                  <IconPlus />
                  <span>Tambah Pilar</span>
                </button>
              </div>

              <div className="admin-console__grid-2">
                <label>
                  Judul Awal
                  <input
                    value={siteConfig.about.titlePrefix}
                    onChange={(e) =>
                      setSiteConfig({
                        ...siteConfig,
                        about: { ...siteConfig.about, titlePrefix: e.target.value },
                      })
                    }
                  />
                </label>
                <label>
                  Aksen Judul
                  <input
                    value={siteConfig.about.titleAccent}
                    onChange={(e) =>
                      setSiteConfig({
                        ...siteConfig,
                        about: { ...siteConfig.about, titleAccent: e.target.value },
                      })
                    }
                  />
                </label>
              </div>
              <label>
                Deskripsi Tentang Kami
                <textarea
                  rows={3}
                  value={siteConfig.about.text}
                  onChange={(e) =>
                    setSiteConfig({
                      ...siteConfig,
                      about: { ...siteConfig.about, text: e.target.value },
                    })
                  }
                />
              </label>

              <div className="admin-console__pillars-edit">
                {siteConfig.about.pillars.map((pillar, idx) => (
                  <div key={idx} className="admin-console__subcard">
                    <label>
                      Judul Pilar {idx + 1}
                      <input
                        value={pillar.title}
                        onChange={(e) => {
                          const pillars = siteConfig.about.pillars.map((p, i) =>
                            i === idx ? { ...p, title: e.target.value } : p,
                          );
                          setSiteConfig({
                            ...siteConfig,
                            about: { ...siteConfig.about, pillars },
                          });
                        }}
                      />
                    </label>
                    <label>
                      Deskripsi Pilar {idx + 1}
                      <textarea
                        rows={2}
                        value={pillar.desc}
                        onChange={(e) => {
                          const pillars = siteConfig.about.pillars.map((p, i) =>
                            i === idx ? { ...p, desc: e.target.value } : p,
                          );
                          setSiteConfig({
                            ...siteConfig,
                            about: { ...siteConfig.about, pillars },
                          });
                        }}
                      />
                    </label>
                    {siteConfig.about.pillars.length > 1 && (
                      <button
                        type="button"
                        className="btn btn--outline btn--sm"
                        onClick={() =>
                          setSiteConfig({
                            ...siteConfig,
                            about: {
                              ...siteConfig.about,
                              pillars: siteConfig.about.pillars.filter((_, i) => i !== idx),
                            },
                          })
                        }
                      >
                        <IconTrash />
                        <span>Hapus Pilar</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button className="btn btn--primary" type="submit" disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan beranda & pilar'}
              </button>
            </form>
          )}

          {tab === 'faqs' && (
            <div className="admin-console__panel">
              <div className="admin-table-head">
                <h2>Tabel Tanya Jawab ({siteConfig.faqs.length})</h2>
                <button type="button" className="btn btn--primary btn--sm" onClick={addFaqItem}>
                  <IconPlus />
                  <span>Tambah FAQ</span>
                </button>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Pertanyaan</th>
                      <th>Ringkasan Jawaban</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {siteConfig.faqs.map((faq, idx) => (
                      <tr key={idx}>
                        <td>{idx + 1}</td>
                        <td>
                          <strong>{faq.question}</strong>
                        </td>
                        <td className="admin-table__truncate">{faq.answer}</td>
                        <td>
                          <div className="admin-table__actions">
                            <button
                              type="button"
                              className="admin-icon-btn"
                              title="Detail"
                              onClick={() => setDetail({ type: 'faq', faq, index: idx })}
                            >
                              <IconEye />
                            </button>
                            <button
                              type="button"
                              className="admin-icon-btn"
                              title="Edit"
                              onClick={() =>
                                setEditingFaqIdx(editingFaqIdx === idx ? null : idx)
                              }
                            >
                              <IconEdit />
                            </button>
                            {siteConfig.faqs.length > 1 && (
                              <button
                                type="button"
                                className="admin-icon-btn admin-icon-btn--danger"
                                title="Hapus"
                                onClick={async () => {
                                  const next = {
                                    ...siteConfig,
                                    faqs: siteConfig.faqs.filter((_, i) => i !== idx),
                                  };
                                  setEditingFaqIdx(null);
                                  await persistConfig(next, 'FAQ dihapus.');
                                }}
                              >
                                <IconTrash />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {editingFaqIdx !== null && siteConfig.faqs[editingFaqIdx] && (
                <div
                  className="admin-modal-backdrop"
                  onClick={() => setEditingFaqIdx(null)}
                >
                  <form
                    className="admin-modal admin-console__editor"
                    onSubmit={handleSaveForm}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {(() => {
                      const idx = editingFaqIdx;
                      const faq = siteConfig.faqs[idx];
                      return (
                        <>
                          <div className="admin-modal__head">
                            <h3>Edit FAQ 0{idx + 1}</h3>
                            <button
                              type="button"
                              className="admin-icon-btn"
                              onClick={() => setEditingFaqIdx(null)}
                            >
                              <IconClose />
                            </button>
                          </div>
                          <label>
                            Pertanyaan
                            <input
                              value={faq.question}
                              onChange={(e) => {
                                const faqs = siteConfig.faqs.map((f, i) =>
                                  i === idx ? { ...f, question: e.target.value } : f,
                                );
                                setSiteConfig({ ...siteConfig, faqs });
                              }}
                            />
                          </label>
                          <label>
                            Jawaban
                            <textarea
                              rows={4}
                              value={faq.answer}
                              onChange={(e) => {
                                const faqs = siteConfig.faqs.map((f, i) =>
                                  i === idx ? { ...f, answer: e.target.value } : f,
                                );
                                setSiteConfig({ ...siteConfig, faqs });
                              }}
                            />
                          </label>
                          <div className="admin-modal__foot">
                            <button
                              type="button"
                              className="btn btn--outline"
                              onClick={() => setEditingFaqIdx(null)}
                            >
                              Tutup
                            </button>
                            <button className="btn btn--primary" type="submit" disabled={saving}>
                              {saving ? 'Menyimpan...' : 'Simpan FAQ'}
                            </button>
                          </div>
                        </>
                      );
                    })()}
                  </form>
                </div>
              )}
            </div>
          )}

          {tab === 'media' && (
            <form className="admin-console__panel" onSubmit={handleSaveForm}>
              <div className="admin-table-head">
                <h2>Tabel Slot Media Utama</h2>
                <button className="btn btn--primary btn--sm" type="submit" disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Simpan URL'}
                </button>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Preview</th>
                      <th>Slot &amp; Kegunaan</th>
                      <th>URL Aktif</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MEDIA_SLOTS.map((slot) => (
                      <tr key={slot.key}>
                        <td>
                          <img
                            className="admin-table__thumb"
                            src={siteConfig.media[slot.key]}
                            alt={slot.label}
                          />
                        </td>
                        <td>
                          <strong>{slot.label}</strong>
                          <br />
                          <small>{slot.hint}</small>
                        </td>
                        <td>
                          <input
                            value={siteConfig.media[slot.key]}
                            onChange={(e) =>
                              setSiteConfig({
                                ...siteConfig,
                                media: { ...siteConfig.media, [slot.key]: e.target.value },
                              })
                            }
                          />
                        </td>
                        <td>
                          <div className="admin-table__actions">
                            <button
                              type="button"
                              className="admin-icon-btn"
                              title="Detail"
                              onClick={() =>
                                setDetail({
                                  type: 'media',
                                  title: slot.label,
                                  url: siteConfig.media[slot.key],
                                  meta: slot.hint,
                                })
                              }
                            >
                              <IconEye />
                            </button>
                            <label className="btn btn--outline btn--sm">
                              {uploadingKey === slot.key ? '...' : 'Unggah'}
                              <input
                                type="file"
                                accept="image/webp,image/png,image/jpeg,image/svg+xml"
                                hidden
                                disabled={uploadingKey === slot.key}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleMediaFile(slot.key, file);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                            <button
                              type="button"
                              className="btn btn--outline btn--sm"
                              onClick={() =>
                                setSiteConfig({
                                  ...siteConfig,
                                  media: {
                                    ...siteConfig.media,
                                    [slot.key]: defaultSiteConfig.media[slot.key],
                                  },
                                })
                              }
                            >
                              Reset
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {mediaList.length > 0 && (
                <>
                  <h3 className="admin-console__section-title">
                    Galeri Media Tersimpan di MySQL ({mediaList.length})
                  </h3>
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Preview</th>
                          <th>URL</th>
                          <th>Tipe</th>
                          <th>Ukuran</th>
                          <th>Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {mediaList.map((item) => (
                          <tr key={item.id}>
                            <td>
                              <img className="admin-table__thumb" src={item.url} alt="" />
                            </td>
                            <td>
                              <code>{item.url}</code>
                            </td>
                            <td>{item.mimeType}</td>
                            <td>{Math.round(item.bytes / 1024)} KB</td>
                            <td>
                              <div className="admin-table__actions">
                                <button
                                  type="button"
                                  className="admin-icon-btn"
                                  title="Detail"
                                  onClick={() =>
                                    setDetail({
                                      type: 'media',
                                      title: item.id,
                                      url: item.url,
                                      meta: `${item.mimeType} · ${Math.round(item.bytes / 1024)} KB`,
                                    })
                                  }
                                >
                                  <IconEye />
                                </button>
                                <button
                                  type="button"
                                  className="admin-icon-btn admin-icon-btn--danger"
                                  title="Hapus"
                                  onClick={() => deleteUploadedMedia(item.id)}
                                >
                                  <IconTrash />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </form>
          )}

          {tab === 'messages' && (
            <div className="admin-console__panel">
              <div className="admin-table-head">
                <h2>Tabel Pesan Masuk ({filteredMessages.length})</h2>
                <div className="admin-console__search">
                  <input
                    type="search"
                    placeholder="Cari nama, kontak, atau isi..."
                    value={searchMsg}
                    onChange={(e) => setSearchMsg(e.target.value)}
                  />
                </div>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Pengirim</th>
                      <th>Kontak</th>
                      <th>Pesan</th>
                      <th>Waktu</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMessages.length === 0 && (
                      <tr>
                        <td colSpan={5} className="admin-table__empty">
                          Tidak ada pesan masuk.
                        </td>
                      </tr>
                    )}
                    {filteredMessages.map((m) => (
                      <tr key={m.id}>
                        <td>
                          <strong>{m.name}</strong>
                        </td>
                        <td>{m.contact}</td>
                        <td className="admin-table__truncate">{m.message}</td>
                        <td>{new Date(m.createdAt).toLocaleString('id-ID')}</td>
                        <td>
                          <div className="admin-table__actions">
                            <button
                              type="button"
                              className="admin-icon-btn"
                              title="Detail pesan"
                              onClick={() => setDetail({ type: 'message', message: m })}
                            >
                              <IconEye />
                            </button>
                            <button
                              type="button"
                              className="admin-icon-btn admin-icon-btn--danger"
                              title="Hapus pesan"
                              onClick={() => deleteMessage(m.id)}
                            >
                              <IconTrash />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'security' && (
            <div style={{ display: 'grid', gap: 20 }}>
              <div className="admin-console__panel">
                <h2 className="admin-console__section-title">Tabel Akun Admin ({users.length})</h2>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Username</th>
                        <th>Role</th>
                        <th>Status</th>
                        <th>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.username}>
                          <td>
                            <strong>@{u.username}</strong>
                          </td>
                          <td>Administrator</td>
                          <td>
                            <span className="admin-badge">
                              {u.username === adminUser ? 'Aktif (Login)' : 'Terdaftar'}
                            </span>
                          </td>
                          <td>
                            <div className="admin-table__actions">
                              {u.username !== adminUser && users.length > 1 && (
                                <button
                                  type="button"
                                  className="admin-icon-btn admin-icon-btn--danger"
                                  title="Hapus akun"
                                  onClick={() => deleteAdminUser(u.username)}
                                >
                                  <IconTrash />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="admin-console__grid-2">
                <form className="admin-console__panel" onSubmit={updatePassword}>
                  <h2 className="admin-console__section-title">Ubah Sandi (@{adminUser})</h2>
                  <label>
                    Kata sandi baru
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                    />
                  </label>
                  <button className="btn btn--primary" type="submit">
                    Perbarui sandi
                  </button>
                </form>

                <form className="admin-console__panel" onSubmit={createAdminUser}>
                  <h2 className="admin-console__section-title">Tambah Akun Admin</h2>
                  <label>
                    Username baru
                    <input
                      required
                      minLength={3}
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      placeholder="editor"
                    />
                  </label>
                  <label>
                    Kata sandi
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newUserPass}
                      onChange={(e) => setNewUserPass(e.target.value)}
                      placeholder="Minimal 6 karakter"
                    />
                  </label>
                  <button className="btn btn--primary" type="submit">
                    <IconPlus />
                    <span>Tambah Admin</span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </section>
      </div>

      {detail && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setDetail(null)}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal__head">
              <h3>
                {detail.type === 'brand' && `Detail: ${detail.brand.name}`}
                {detail.type === 'faq' && `Detail FAQ #${detail.index + 1}`}
                {detail.type === 'message' && `Pesan dari ${detail.message.name}`}
                {detail.type === 'media' && `Detail Media: ${detail.title}`}
              </h3>
              <button type="button" className="admin-icon-btn" onClick={() => setDetail(null)}>
                <IconClose />
              </button>
            </div>

            {detail.type === 'brand' && (
              <div className="admin-modal__body">
                <div className="admin-modal__preview">
                  <img src={getBrandImage(detail.brand)} alt={detail.brand.name} />
                </div>
                <p>
                  <strong>Path:</strong> <code>{detail.brand.path}</code> ·{' '}
                  <strong>Kategori:</strong> {detail.brand.category}
                </p>
                <p>
                  <strong>Peran:</strong> {detail.brand.role}
                </p>
                <p>
                  <strong>Headline:</strong> {detail.brand.title}
                </p>
                <p>{detail.brand.intro}</p>
                <div>
                  <strong>Layanan ({detail.brand.services.length}):</strong>
                  <ul>
                    {detail.brand.services.map((s) => (
                      <li key={s.title}>
                        <strong>{s.title}</strong> — {s.desc}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="admin-table__actions">
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => {
                      const idx = detail.index;
                      setDetail(null);
                      setTab('brands');
                      setEditingBrandIdx(idx);
                    }}
                  >
                    <IconEdit />
                    <span>Edit Lini Usaha</span>
                  </button>
                  <Link to={detail.brand.path} className="btn btn--outline btn--sm">
                    <IconExternal />
                    <span>Buka Halaman</span>
                  </Link>
                </div>
              </div>
            )}

            {detail.type === 'faq' && (
              <div className="admin-modal__body">
                <p>
                  <strong>Pertanyaan:</strong> {detail.faq.question}
                </p>
                <p>
                  <strong>Jawaban:</strong> {detail.faq.answer}
                </p>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => {
                    const idx = detail.index;
                    setDetail(null);
                    setTab('faqs');
                    setEditingFaqIdx(idx);
                  }}
                >
                  <IconEdit />
                  <span>Edit FAQ</span>
                </button>
              </div>
            )}

            {detail.type === 'message' && (
              <div className="admin-modal__body">
                <p>
                  <strong>Pengirim:</strong> {detail.message.name}
                </p>
                <p>
                  <strong>Kontak:</strong> {detail.message.contact}
                </p>
                <p>
                  <strong>Waktu:</strong>{' '}
                  {new Date(detail.message.createdAt).toLocaleString('id-ID')}
                </p>
                <div className="admin-modal__quote">{detail.message.message}</div>
                <div className="admin-table__actions">
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={() => deleteMessage(detail.message.id)}
                  >
                    <IconTrash />
                    <span>Hapus Pesan</span>
                  </button>
                </div>
              </div>
            )}

            {detail.type === 'media' && (
              <div className="admin-modal__body">
                <div className="admin-modal__preview">
                  <img src={detail.url} alt={detail.title} />
                </div>
                <p>
                  <strong>URL:</strong> <code>{detail.url}</code>
                </p>
                <p>{detail.meta}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
