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

type TabKey = 'contact' | 'home' | 'brands' | 'messages';

export default function AdminPage() {
  useDocumentMeta({
    title: 'Admin — IRPoint',
    description: 'Panel pengelolaan konten dan kontak IRPoint.',
    themeColor: '#0c342c',
    noIndex: true,
  });

  const { siteConfig, setSiteConfig } = useContact();
  const [token, setToken] = useState(() => sessionStorage.getItem('irpoint_token') || '');
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [tab, setTab] = useState<TabKey>('contact');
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
    const password = String(new FormData(e.currentTarget).get('password') ?? '');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { token: string };
      sessionStorage.setItem('irpoint_token', data.token);
      setToken(data.token);
      setStatus('');
    } catch {
      setStatus('Login gagal atau API belum berjalan.');
    }
  };

  const logout = () => {
    sessionStorage.removeItem('irpoint_token');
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
      setStatus('Semua perubahan berhasil disimpan.');
    } catch {
      setStatus('Gagal menyimpan perubahan.');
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

  return (
    <main className="admin-page shell">
      <p className="eyebrow">IRPOINT / ADMIN</p>
      <div className="admin-page__head">
        <h1>Kelola ekosistem</h1>
        {token && (
          <button type="button" className="btn btn--outline btn--sm" onClick={logout}>
            Keluar
          </button>
        )}
      </div>

      {!token ? (
        <form className="admin-page__card" onSubmit={login}>
          <label>
            Kata sandi admin
            <input name="password" type="password" required autoComplete="current-password" />
          </label>
          <button className="btn btn--primary" type="submit">
            Masuk
          </button>
        </form>
      ) : (
        <>
          <div className="admin-page__tabs" role="tablist">
            {(
              [
                ['contact', 'Kontak'],
                ['home', 'Beranda'],
                ['brands', 'Lini Usaha'],
                ['messages', `Pesan (${messages.length})`],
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

          {tab !== 'messages' ? (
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
          ) : (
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
          )}
        </>
      )}

      <p className="admin-page__status" role="status">
        {status}
      </p>
    </main>
  );
}
