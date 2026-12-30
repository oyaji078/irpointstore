import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  defaultSiteConfig,
  emptyContact,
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
  resolveContact: (brandId?: string) => ContactInfo;
}

const ContactContext = createContext<ContactContextValue>({
  siteConfig: defaultSiteConfig,
  setSiteConfig: () => {},
  contact: defaultSiteConfig.contact,
  setContact: () => {},
  resolveContact: () => defaultSiteConfig.contact,
});

function hasAnyContact(c?: Partial<ContactInfo>): boolean {
  if (!c) return false;
  return Boolean(
    c.whatsapp?.trim() ||
      c.email?.trim() ||
      c.telegram?.trim() ||
      c.instagram?.trim() ||
      c.tiktok?.trim() ||
      c.socialUrl?.trim(),
  );
}

export function ContactProvider({ children }: { children: React.ReactNode }) {
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(defaultSiteConfig);

  useEffect(() => {
    const controller = new AbortController();

    async function loadConfig() {
      try {
        const res = await fetch('/api/config', { signal: controller.signal });
        if (!res.ok) return;
        const data = (await res.json()) as Partial<SiteConfig>;
        setSiteConfig((prev) => {
          const mergedBrandContacts: Record<string, ContactInfo> = { ...prev.brandContacts };
          if (data.brandContacts) {
            for (const [k, v] of Object.entries(data.brandContacts)) {
              mergedBrandContacts[k] = { ...emptyContact, ...v };
            }
          }
          return {
            contactMode: data.contactMode ?? prev.contactMode,
            contact: data.contact ? { ...emptyContact, ...data.contact } : prev.contact,
            brandContacts: mergedBrandContacts,
            hero: data.hero ? { ...prev.hero, ...data.hero } : prev.hero,
            about: data.about ? { ...prev.about, ...data.about } : prev.about,
            brands:
              Array.isArray(data.brands) && data.brands.length > 0 ? data.brands : prev.brands,
            faqs: Array.isArray(data.faqs) && data.faqs.length > 0 ? data.faqs : prev.faqs,
            media: data.media ? { ...prev.media, ...data.media } : prev.media,
          };
        });
      } catch {
        // Static / offline mode falls back gracefully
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
      resolveContact: (brandId?: string) => {
        if (siteConfig.contactMode === 'shared' || !brandId) {
          return siteConfig.contact;
        }
        const unit = siteConfig.brandContacts[brandId];
        return hasAnyContact(unit) ? { ...emptyContact, ...unit } : siteConfig.contact;
      },
    }),
    [siteConfig],
  );

  return <ContactContext.Provider value={value}>{children}</ContactContext.Provider>;
}

export function useContact(): ContactContextValue {
  return useContext(ContactContext);
}
