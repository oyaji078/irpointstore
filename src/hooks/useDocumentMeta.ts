import { useEffect } from 'react';

interface DocumentMetaOptions {
  title: string;
  description?: string;
  path?: string;
  themeColor?: string;
  noIndex?: boolean;
}

const SITE_ORIGIN = 'https://irpointstore.com';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

export function useDocumentMeta({
  title,
  description = 'IRPoint Store — Ekosistem digital menaungi IRPoint Store (laptop & perangkat kerja), Sikuota (kuota internet & QRIS), dan IRPoint Works (website & otomasi bisnis).',
  path = '/',
  themeColor = '#0c342c',
  noIndex = false,
}: DocumentMetaOptions): void {
  useEffect(() => {
    document.title = title;
    const url = `${SITE_ORIGIN}${path === '/' ? '' : path}`;

    upsertMeta('name', 'theme-color', themeColor);
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', url);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;
  }, [title, description, path, themeColor, noIndex]);
}
