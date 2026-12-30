import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  defaultSiteConfig,
  type ContactInfo,
  type SiteConfig,
} from '../data/siteConfig';

export type { ContactInfo, SiteConfig };
export const defaultContact = defaultSiteConfig.contact;

interface ContactContextValue {
  siteConfig: SiteConfig;
  setSiteConfig: React.Dispatch<React.SetStateAction<SiteConfig>>;
  contact: ContactInfo;
  setContact: (next: ContactInfo) => void;
}

const ContactContext = createContext<ContactContextValue>({
  siteConfig: defaultSiteConfig,
  setSiteConfig: () => {},
  contact: defaultSiteConfig.contact,
  setContact: () => {},
});

export function ContactProvider({ children }: { children: React.ReactNode }) {
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(defaultSiteConfig);

  useEffect(() => {
    const controller = new AbortController();

    async function loadConfig() {
      try {
        const res = await fetch('/api/config', { signal: controller.signal });
        if (!res.ok) return;
        const data = (await res.json()) as Partial<SiteConfig>;
        setSiteConfig((prev) => ({
          contact: data.contact ?? prev.contact,
          brandContacts: data.brandContacts
            ? {
                store: data.brandContacts.store ?? prev.brandContacts.store,
                sikuota: data.brandContacts.sikuota ?? prev.brandContacts.sikuota,
                works: data.brandContacts.works ?? prev.brandContacts.works,
              }
            : prev.brandContacts,
          hero: data.hero ? { ...prev.hero, ...data.hero } : prev.hero,
          about: data.about ? { ...prev.about, ...data.about } : prev.about,
          brands: Array.isArray(data.brands) && data.brands.length > 0 ? data.brands : prev.brands,
          faqs: Array.isArray(data.faqs) && data.faqs.length > 0 ? data.faqs : prev.faqs,
          media: data.media ? { ...prev.media, ...data.media } : prev.media,
        }));
      } catch {
        // Static / offline mode falls back gracefully to defaultSiteConfig
      }
    }

    loadConfig();

    return () => {
      controller.abort();
    };
  }, []);

  const value = useMemo<ContactContextValue>(
    () => ({
      siteConfig,
      setSiteConfig,
      contact: siteConfig.contact,
      setContact: (next: ContactInfo) =>
        setSiteConfig((prev) => ({ ...prev, contact: next })),
    }),
    [siteConfig],
  );

  return <ContactContext.Provider value={value}>{children}</ContactContext.Provider>;
}

export function useContact(): ContactContextValue {
  return useContext(ContactContext);
}
