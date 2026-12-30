import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useContact, type SiteConfig } from '../context/ContactContext';
import { defaultSiteConfig, type MediaConfig } from '../data/siteConfig';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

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
  | 'contact'
  | 'home'
  | 'brands'
  | 'faqs'
  | 'media'
  | 'messages'
  | 'security';

const MEDIA_SLOTS: Array<{ key: keyof MediaConfig; label: string; hint: string }> = [
  { key: 'mascotUrl', label: 'Maskot Hero Utama', hint: 'Ditampilkan di tengah matahari beranda' },
  { key: 'storeImageUrl', label: 'Visual IRPoint Store', hint: 'Kartu & halaman detail IRPoint Store' },
  { key: 'sikuotaMascotUrl', label: 'Maskot Sikuota', hint: 'Halaman detail Sikuota' },
  { key: 'sikuotaLogoLightUrl', label: 'Logo Sikuota (Latar Terang)', hint: 'Kartu Sikuota kondisi normal' },
  { key: 'sikuotaLogoDarkUrl', label: 'Logo Sikuota (Latar Gelap)', hint: 'Kartu Sikuota hover & hero gelap' },
];

export default function AdminPage() {
  useDocumentMeta({
    title: 'Admin Console — IRPoint',
    description: 'Panel pengelolaan konten, gambar, dan kontak IRPoint.',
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
  const [searchMsg, setSearchMsg] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newUserPass, setNewUserPass] = useState('');
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();
    const headers = { Authorization: `Bearer ${token}` };

    async function loadAdminData() {
      try {
        const [msgRes, mediaRes, userRes] = await Promise.all([
          fetch('/api/admin/messages', { headers, signal: controller.signal }),
          fetch('/api/admin/media', { headers, signal: controller.signal }),
          fetch('/api/admin/users', { headers, signal: controller.signal }),
        ]);
        if (msgRes.ok) setMessages((await msgRes.json()) as MessageItem[]);
        if (mediaRes.ok) setMediaList((await mediaRes.json()) as MediaItem[]);
        if (userRes.ok) setUsers((await userRes.json()) as AdminUserItem[]);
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
    setStatus('');

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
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
    sessionStorage.removeItem('irpoint_token');
    sessionStorage.removeItem('irpoint_user');
    setToken('');
    setMessages([]);
    setMediaList([]);
    setUsers([]);
    setStatus('Sesi admin diakhiri.');
  };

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
      if (!res.ok) throw new Error();
      const updated = (await res.json()) as Partial<SiteConfig>;
      setSiteConfig((prev) => ({
        contact: updated.contact ?? prev.contact,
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

  const deleteUploadedMedia = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/media/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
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
    const newBrand = {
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
    };
    setSiteConfig({
      ...siteConfig,
      brands: [...siteConfig.brands, newBrand],
      brandContacts: {
        ...siteConfig.brandContacts,
        [id]: { whatsapp: '', email: '', telegram: '' },
      },
    });
    setStatus('Lini usaha ditambahkan. Klik Simpan semua lini usaha untuk menyimpan ke DB.');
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
      if (!res.ok) throw new Error();
      const created = (await res.json()) as { username: string };
      setUsers((prev) => [...prev, { username: created.username, createdAt: new Date().toISOString() }]);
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
      if (!res.ok) throw new Error();
      setMessages((prev) => prev.filter((m) => m.id !== id));
      setStatus('Pesan dihapus.');
    } catch {
      setStatus('Gagal menghapus pesan.');
    }
  };

  if (!token) {
    return (
      <main className="admin-login shell">
        <div className="admin-login__frame">
          <div className="admin-login__visual" aria-hidden="true">
            <img
              className="admin-login__sun"
              src="/assets/papercut/desktop/01_matahari_merah.webp"
              alt=""
            />
            <img
              className="admin-login__mountains"
              src="/assets/papercut/desktop/04_pegunungan_putih_pagoda.webp"
              alt=""
            />
            <img
              className="admin-login__mascot"
              src={siteConfig.media.mascotUrl}
              alt=""
              width={600}
              height={900}
            />
            <div className="admin-login__badge">IRPoint Console</div>
          </div>

          <div className="admin-login__panel">
            <p className="eyebrow">IRPOINT / ADMIN</p>
            <h1>Masuk ke panel</h1>
            <p className="admin-login__subtitle">
              Kelola konten beranda, lini usaha, gambar, kontak, dan pesan masuk.
            </p>

            <form className="admin-login__form" onSubmit={login}>
              <label>
                Username
                <input
                  name="username"
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="admin"
                />
              </label>
              <label>
                Kata sandi
                <input
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                />
              </label>
              <button className="btn btn--primary" type="submit">
                Masuk ↗
              </button>
            </form>

            {status && (
              <p className="admin-console__toast admin-console__toast--inline" role="status">
                {status}
              </p>
            )}
          </div>
        </div>
      </main>
    );
  }

  const activeContacts = Object.values(siteConfig.contact).filter((v) => v.trim()).length;

  return (
    <main className="admin-console shell">
      <div className="admin-console__shell">
        <aside className="admin-console__sidebar">
          <div className="admin-console__brand">
            <span className="admin-console__avatar">IR</span>
            <div>
              <strong>IRPoint Console</strong>
              <small>@{adminUser}</small>
            </div>
          </div>

          <nav className="admin-console__nav" aria-label="Menu admin">
            {(
              [
                ['overview', 'Ringkasan'],
                ['contact', 'Kontak & Tautan'],
                ['home', 'Beranda & Pilar'],
                ['brands', 'Lini Usaha & Layanan'],
                ['faqs', 'Tanya Jawab (AEO)'],
                ['media', 'Gambar & Media'],
                ['messages', `Pesan Masuk (${messages.length})`],
                ['security', 'Akun & Sandi'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={
                  tab === key
                    ? 'admin-console__nav-item admin-console__nav-item--active'
                    : 'admin-console__nav-item'
                }
                onClick={() => {
                  setTab(key);
                  setStatus('');
                }}
              >
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className="admin-console__sidebar-foot">
            <Link to="/" className="btn btn--outline btn--sm">
              Lihat Web ↗
            </Link>
            <button type="button" className="btn btn--outline btn--sm" onClick={logout}>
              Keluar
            </button>
          </div>
        </aside>

        <section className="admin-console__main">
          <header className="admin-console__topbar">
            <div>
              <p className="eyebrow">PANEL PENGELOLAAN</p>
              <h1>
                {tab === 'overview' && 'Ringkasan Ekosistem'}
                {tab === 'contact' && 'Kontak & Tautan'}
                {tab === 'home' && 'Beranda & Tentang Kami'}
                {tab === 'brands' && 'Lini Usaha & Layanan'}
                {tab === 'faqs' && 'Tanya Jawab (AEO)'}
                {tab === 'media' && 'Gambar & Media'}
                {tab === 'messages' && 'Pesan Masuk'}
                {tab === 'security' && 'Akun & Keamanan'}
              </h1>
            </div>
            {status && (
              <div className="admin-console__toast" role="status">
                {status}
              </div>
            )}
          </header>

          {tab === 'overview' && (
            <div className="admin-console__overview">
              <div className="admin-console__stats">
                <article className="admin-stat">
                  <span>Unit Usaha</span>
                  <strong>{siteConfig.brands.length}</strong>
                  <small>Kelola di Lini Usaha</small>
                </article>
                <article className="admin-stat">
                  <span>Pesan Masuk</span>
                  <strong>{messages.length}</strong>
                  <small>Dari form kontak publik</small>
                </article>
                <article className="admin-stat">
                  <span>Tanya Jawab</span>
                  <strong>{siteConfig.faqs.length}</strong>
                  <small>FAQ AEO di beranda</small>
                </article>
                <article className="admin-stat">
                  <span>Media DB</span>
                  <strong>{mediaList.length}</strong>
                  <small>{activeContacts}/3 kontak utama</small>
                </article>
              </div>

              <div className="admin-console__quick">
                <h2>Aksi Cepat</h2>
                <div className="admin-console__quick-grid">
                  <button type="button" onClick={() => setTab('brands')}>
                    <strong>Tambah / Edit Lini Usaha</strong>
                    <span>Atur unit usaha, layanan, dan gambar kartunya</span>
                  </button>
                  <button type="button" onClick={() => setTab('faqs')}>
                    <strong>Kelola Tanya Jawab (AEO)</strong>
                    <span>Tambah, ubah, atau hapus Q&amp;A di beranda</span>
                  </button>
                  <button type="button" onClick={() => setTab('contact')}>
                    <strong>Atur Kontak Per Usaha</strong>
                    <span>WhatsApp, Email, dan Telegram tiap lini usaha</span>
                  </button>
                  <button type="button" onClick={() => setTab('messages')}>
                    <strong>Periksa Pesan ({messages.length})</strong>
                    <span>Baca atau hapus pesan dari pengunjung</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'contact' && (
            <form className="admin-console__panel" onSubmit={handleSaveForm}>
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
                </div>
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
              </fieldset>

              {siteConfig.brands.map((brand) => {
                const unitContact = siteConfig.brandContacts[brand.id] ?? {
                  whatsapp: '',
                  email: '',
                  telegram: '',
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
                    </div>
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

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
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
                  + Tambah Pilar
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
                        Hapus Pilar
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

          {tab === 'brands' && (
            <form className="admin-console__panel" onSubmit={handleSaveForm}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  Total {siteConfig.brands.length} lini usaha aktif
                </span>
                <button type="button" className="btn btn--outline btn--sm" onClick={addBusinessUnit}>
                  + Tambah Lini Usaha
                </button>
              </div>

              {siteConfig.brands.map((brand, bIdx) => (
                <fieldset key={brand.id} className="admin-console__fieldset">
                  <legend>{brand.name}</legend>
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
                      URL Path (contoh: /layanan-baru)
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
                      <label className="btn btn--outline btn--sm" style={{ width: 'fit-content' }}>
                        {uploadingKey === `brand-${bIdx}` ? 'Mengunggah...' : 'Unggah Gambar'}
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

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: 13 }}>Layanan ({brand.services.length})</strong>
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
                      + Tambah Layanan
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
                                  ? { ...b, services: b.services.filter((_, si) => si !== sIdx) }
                                  : b,
                              );
                              setSiteConfig({ ...siteConfig, brands });
                            }}
                          >
                            Hapus Layanan
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {siteConfig.brands.length > 1 && (
                    <button
                      type="button"
                      className="btn btn--outline btn--sm"
                      style={{ width: 'fit-content' }}
                      onClick={() =>
                        setSiteConfig({
                          ...siteConfig,
                          brands: siteConfig.brands.filter((_, i) => i !== bIdx),
                        })
                      }
                    >
                      Hapus lini usaha ini
                    </button>
                  )}
                </fieldset>
              ))}

              <button className="btn btn--primary" type="submit" disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan semua lini usaha'}
              </button>
            </form>
          )}

          {tab === 'faqs' && (
            <form className="admin-console__panel" onSubmit={handleSaveForm}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  Total {siteConfig.faqs.length} tanya jawab (AEO)
                </span>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() =>
                    setSiteConfig({
                      ...siteConfig,
                      faqs: [
                        ...siteConfig.faqs,
                        { question: 'Pertanyaan baru?', answer: 'Jawaban singkat dan jelas.' },
                      ],
                    })
                  }
                >
                  + Tambah Tanya Jawab
                </button>
              </div>

              {siteConfig.faqs.map((faq, idx) => (
                <fieldset key={idx} className="admin-console__fieldset">
                  <legend>FAQ 0{idx + 1}</legend>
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
                      rows={3}
                      value={faq.answer}
                      onChange={(e) => {
                        const faqs = siteConfig.faqs.map((f, i) =>
                          i === idx ? { ...f, answer: e.target.value } : f,
                        );
                        setSiteConfig({ ...siteConfig, faqs });
                      }}
                    />
                  </label>
                  {siteConfig.faqs.length > 1 && (
                    <button
                      type="button"
                      className="btn btn--outline btn--sm"
                      style={{ width: 'fit-content' }}
                      onClick={() =>
                        setSiteConfig({
                          ...siteConfig,
                          faqs: siteConfig.faqs.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      Hapus FAQ ini
                    </button>
                  )}
                </fieldset>
              ))}

              <button className="btn btn--primary" type="submit" disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan tanya jawab'}
              </button>
            </form>
          )}

          {tab === 'media' && (
            <form className="admin-console__panel" onSubmit={handleSaveForm}>
              <div className="admin-console__media-grid">
                {MEDIA_SLOTS.map((slot) => (
                  <article key={slot.key} className="admin-media-card">
                    <div className="admin-media-card__preview">
                      <img src={siteConfig.media[slot.key]} alt={slot.label} />
                    </div>
                    <div className="admin-media-card__info">
                      <strong>{slot.label}</strong>
                      <small>{slot.hint}</small>
                      <input
                        value={siteConfig.media[slot.key]}
                        onChange={(e) =>
                          setSiteConfig({
                            ...siteConfig,
                            media: { ...siteConfig.media, [slot.key]: e.target.value },
                          })
                        }
                      />
                      <div className="admin-media-card__actions">
                        <label className="btn btn--outline btn--sm admin-media-card__upload">
                          {uploadingKey === slot.key ? 'Mengunggah...' : 'Unggah Gambar'}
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
                          Default
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <button className="btn btn--primary" type="submit" disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan URL gambar'}
              </button>

              {mediaList.length > 0 && (
                <fieldset className="admin-console__fieldset">
                  <legend>Galeri Media Tersimpan ({mediaList.length})</legend>
                  <div className="admin-console__media-grid">
                    {mediaList.map((item) => (
                      <div key={item.id} className="admin-media-card">
                        <div className="admin-media-card__preview">
                          <img src={item.url} alt="" />
                        </div>
                        <div className="admin-media-card__info">
                          <strong>{item.url}</strong>
                          <small>
                            {item.mimeType} · {Math.round(item.bytes / 1024)} KB
                          </small>
                          <div className="admin-media-card__actions">
                            <button
                              type="button"
                              className="btn btn--outline btn--sm"
                              onClick={() => deleteUploadedMedia(item.id)}
                            >
                              Hapus dari DB
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </fieldset>
              )}
            </form>
          )}

          {tab === 'messages' && (
            <div className="admin-console__panel">
              <div className="admin-console__search">
                <input
                  type="search"
                  placeholder="Cari nama, kontak, atau isi pesan..."
                  value={searchMsg}
                  onChange={(e) => setSearchMsg(e.target.value)}
                />
              </div>

              <div className="admin-console__messages">
                {filteredMessages.length === 0 && (
                  <p className="admin-console__empty">Tidak ada pesan masuk yang cocok.</p>
                )}
                {filteredMessages.map((m) => (
                  <article key={m.id} className="admin-msg-card">
                    <div className="admin-msg-card__top">
                      <div>
                        <strong>{m.name}</strong>
                        <small>
                          {m.contact} · {new Date(m.createdAt).toLocaleString('id-ID')}
                        </small>
                      </div>
                      <button
                        type="button"
                        className="btn btn--outline btn--sm"
                        onClick={() => deleteMessage(m.id)}
                      >
                        Hapus
                      </button>
                    </div>
                    <p>{m.message}</p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {tab === 'security' && (
            <div style={{ display: 'grid', gap: 20 }}>
              <form className="admin-console__panel" onSubmit={updatePassword}>
                <h2 className="admin-console__section-title">Ubah Kata Sandi (@{adminUser})</h2>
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
                  Perbarui kata sandi
                </button>
              </form>

              <form className="admin-console__panel" onSubmit={createAdminUser}>
                <h2 className="admin-console__section-title">Tambah Akun Admin</h2>
                <div className="admin-console__grid-2">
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
                </div>
                <button className="btn btn--primary" type="submit">
                  + Tambah Admin
                </button>
              </form>

              <div className="admin-console__panel">
                <h2 className="admin-console__section-title">Daftar Akun Admin ({users.length})</h2>
                <div className="admin-console__messages">
                  {users.map((u) => (
                    <article key={u.username} className="admin-msg-card">
                      <div className="admin-msg-card__top" style={{ marginBottom: 0 }}>
                        <div>
                          <strong>@{u.username}</strong>
                          <small>{u.username === adminUser ? 'Sedang login' : 'Admin'}</small>
                        </div>
                        {u.username !== adminUser && users.length > 1 && (
                          <button
                            type="button"
                            className="btn btn--outline btn--sm"
                            onClick={() => deleteAdminUser(u.username)}
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
