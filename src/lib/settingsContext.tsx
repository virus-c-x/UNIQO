import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { WebsiteSettings } from '../types/studio';
import { resolveAssetUrl } from './assets';
import { DEFAULT_SETTINGS, mapSettingsRow } from './defaultSettings';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';

interface SettingsContextValue {
  settings: WebsiteSettings;
  loading: boolean;
  refreshSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  loading: false,
  refreshSettings: async () => {},
});

function syncHeadMetadata(settings: WebsiteSettings) {
  if (typeof document === 'undefined') return;
  if (settings.metaTitle) {
    document.title = settings.metaTitle;
  }
  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta && settings.metaDescription) {
    descMeta.setAttribute('content', settings.metaDescription);
  }
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle && settings.metaTitle) {
    ogTitle.setAttribute('content', settings.metaTitle);
  }
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc && settings.metaDescription) {
    ogDesc.setAttribute('content', settings.metaDescription);
  }
  const faviconLink = document.querySelector('link[rel="icon"]');
  if (faviconLink && settings.faviconUrl) {
    faviconLink.setAttribute('href', resolveAssetUrl(settings.faviconUrl));
  }
}

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured());

  const refreshSettings = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('website_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle();

      if (!error && data) {
        const mapped = mapSettingsRow(data as Record<string, unknown>);
        setSettings(mapped);
        syncHeadMetadata(mapped);
      }
    } catch {
      // Keep default settings if network is offline or table hasn't been seeded yet
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    syncHeadMetadata(settings);
  }, [settings]);

  useEffect(() => {
    void refreshSettings();
  }, [refreshSettings]);

  const value = useMemo(
    () => ({ settings, loading, refreshSettings }),
    [settings, loading, refreshSettings]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export function useSettings(): SettingsContextValue {
  return useContext(SettingsContext);
}
