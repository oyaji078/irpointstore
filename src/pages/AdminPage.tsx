import React, { useEffect, useState } from 'react';
import { useContact, type SiteConfig } from '../context/ContactContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

interface MessageItem {
  id: string;
  name: string;
  contact: string;
  message: string;
  createdAt: string;
}

type TabKey = 'contact' | 'home' | 'brands' | 'messages' | 'security';

export default function AdminPage() {
  useDocumentMeta({
    title: 'Admin — IRPoint',
    description: 'Panel pengelolaan konten dan kontak IRPoint.',
    path: '/admin',
    themeColor: '#0c342c',
    noIndex: true,
  });

  const { siteConfig, setSiteConfig } = useContact();
  const [token, setToken] = useState(() => sessionStorage.getItem('irpoint_token') || '');
  const [adminUser, setAdminUser] = useState(() => sessionStorage.getItem('irpoint_user') || 'admin');
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [tab, setTab] = useState<TabKey>('contact');
  const [newPassword, setNewPassword] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    async function loadMessages() {
      try {
        const res = await fetch('/api/admin/messages', {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        if (!res.ok) {
          setMessages([]);
          return;
        }
        const items = (await res.json()) as MessageItem[];
        setMessages(items);
      } catch {
        setStatus('API tidak tersedia. Jalankan npm run dev:api.');
      }
    }

    loadMessages();

    return () => {
      controller.abort();
    };
  }, [token]);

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
    setStatus('Sesi admin diakhiri.');
  };

  const saveAll = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(siteConfig),
      });
      if (!res.ok) throw new Error();
      const updated = (await res.json()) as Partial<SiteConfig>;
      setSiteConfig((prev) => ({
        contact: updated.contact ?? prev.contact,
        hero: updated.hero ? { ...prev.hero, ...updated.hero } : prev.hero,
        about: updated.about ? { ...prev.about, ...updated.about } : prev.about,
        brands:
          Array.isArray(updated.brands) && updated.brands.length > 0
            ? updated.brands
            : prev.brands,
      }));
      setStatus('Semua perubahan berhasil disimpan ke database.');
    } catch {
      setStatus('Gagal menyimpan perubahan.');
    }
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
      setStatus('Kata sandi admin berhasil diperbarui di database.');
    } catch {
      setStatus('Gagal memperbarui kata sandi (minimal 6 karakter).');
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
              src="/assets/maskotir.webp"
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
              Kelola konten beranda, informasi unit usaha, kontak, dan pesan masuk.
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
              <p className="admin-page__status" role="status">
                {status}
              </p>
            )}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-page shell">
      <p className="eyebrow">IRPOINT / ADMIN · {adminUser.toUpperCase()}</p>
      <div className="admin-page__head">
        <h1>Kelola ekosistem</h1>
        <button type="button" className="btn btn--outline btn--sm" onClick={logout}>
          Keluar
        </button>
      </div>

      <div className="admin-page__tabs" role="tablist">
        {(
          [
            ['contact', 'Kontak'],
            ['home', 'Beranda'],
            ['brands', 'Lini Usaha'],
            ['messages', `Pesan (${messages.length})`],
            ['security', 'Akun'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            className={tab === key ? 'btn btn--primary btn--sm' : 'btn btn--outline btn--sm'}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'messages' ? (
        <div className="admin-page__messages">
          {messages.length === 0 && <p>Belum ada pesan masuk.</p>}
          {messages.map((m) => (
            <article key={m.id}>
              <div className="admin-page__msg-top">
                <strong>{m.name}</strong>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => deleteMessage(m.id)}
                >
                  Hapus
                </button>
              </div>
              <small>
                {m.contact} · {m.createdAt}
              </small>
              <p>{m.message}</p>
            </article>
          ))}
        </div>
      ) : tab === 'security' ? (
        <form className="admin-page__card" onSubmit={updatePassword}>
          <label>
            Username aktif
            <input value={adminUser} disabled />
          </label>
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
      ) : (
        <form className="admin-page__card" onSubmit={saveAll}>
          {tab === 'contact' && (
            <>
              {(['whatsapp', 'email', 'telegram'] as const).map((key) => (
                <label key={key}>
                  {key}
                  <input
                    value={siteConfig.contact[key]}
                    onChange={(e) =>
                      setSiteConfig({
                        ...siteConfig,
                        contact: { ...siteConfig.contact, [key]: e.target.value },
                      })
                    }
                  />
                </label>
              ))}
            </>
          )}

          {tab === 'home' && (
            <>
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
              <label>
                Tentang Kami — Deskripsi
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
            </>
          )}

          {tab === 'brands' &&
            siteConfig.brands.map((brand, bIdx) => (
              <fieldset key={brand.id} className="admin-page__fieldset">
                <legend>{brand.name}</legend>
                <label>
                  Peran / Subjudul
                  <input
                    value={brand.role}
                    onChange={(e) => {
                      const nextBrands = siteConfig.brands.map((b, i) =>
                        i === bIdx ? { ...b, role: e.target.value } : b,
                      );
                      setSiteConfig({ ...siteConfig, brands: nextBrands });
                    }}
                  />
                </label>
                <label>
                  Headline
                  <input
                    value={brand.title}
                    onChange={(e) => {
                      const nextBrands = siteConfig.brands.map((b, i) =>
                        i === bIdx ? { ...b, title: e.target.value } : b,
                      );
                      setSiteConfig({ ...siteConfig, brands: nextBrands });
                    }}
                  />
                </label>
                <label>
                  Deskripsi
                  <textarea
                    rows={2}
                    value={brand.intro}
                    onChange={(e) => {
                      const nextBrands = siteConfig.brands.map((b, i) =>
                        i === bIdx ? { ...b, intro: e.target.value } : b,
                      );
                      setSiteConfig({ ...siteConfig, brands: nextBrands });
                    }}
                  />
                </label>
              </fieldset>
            ))}

          <button className="btn btn--primary" type="submit">
            Simpan semua perubahan
          </button>
        </form>
      )}

      <p className="admin-page__status" role="status">
        {status}
      </p>
    </main>
  );
}
