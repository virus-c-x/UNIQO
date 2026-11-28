import React, { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { saveWebsiteSettings } from '../../lib/adminApi';
import { resolveAssetUrl } from '../../lib/assets';
import { useSettings } from '../../lib/settingsContext';
import type { AboutPillar, WebsiteSettings } from '../../types/studio';
import { AdminNoticeBanner, InlineMediaUploadButton } from './AdminShared';

export const SettingsContentPanel: React.FC = () => {
  const { settings, refreshSettings } = useSettings();
  const [draft, setDraft] = useState<WebsiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const updateField = <K extends keyof WebsiteSettings>(key: K, value: WebsiteSettings[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const updatePillar = (index: number, patch: Partial<AboutPillar>) => {
    setDraft((prev) => ({
      ...prev,
      aboutPillars: prev.aboutPillars.map((p, idx) => (idx === index ? { ...p, ...patch } : p)),
    }));
  };

  const addPillar = () => {
    setDraft((prev) => ({
      ...prev,
      aboutPillars: [
        ...prev.aboutPillars,
        {
          number: String(prev.aboutPillars.length + 1).padStart(2, '0'),
          title: 'New Principle',
          description: '',
        },
      ],
    }));
  };

  const removePillar = (index: number) => {
    if (draft.aboutPillars.length <= 1) return;
    setDraft((prev) => ({
      ...prev,
      aboutPillars: prev.aboutPillars.filter((_, idx) => idx !== index),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      await saveWebsiteSettings(draft);
      await refreshSettings();
      setNotice({ type: 'success', message: 'Website settings and content updated live.' });
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save settings.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-[#111115]/[0.07] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#111115]">
            General Settings &amp; Content
          </h2>
          <p className="mt-1 text-[14px] text-[#52525E]">
            Manage brand assets, homepage messaging, page copy, contact links, navigation, and metadata.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#6D28D9] px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#5B21B6] disabled:opacity-60"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{saving ? 'Saving…' : 'Save Changes'}</span>
        </button>
      </div>

      {notice && (
        <AdminNoticeBanner
          type={notice.type}
          message={notice.message}
          onDismiss={() => setNotice(null)}
        />
      )}

      {/* Brand Identity & Media */}
      <section className="optical-glass-surface space-y-5 rounded-2xl p-6">
        <h3 className="font-display text-[17px] font-semibold text-[#111115]">
          Brand Identity &amp; Visual Assets
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Studio Name</label>
            <input
              type="text"
              value={draft.studioName}
              onChange={(e) => updateField('studioName', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Browser Page Title</label>
            <input
              type="text"
              value={draft.metaTitle}
              onChange={(e) => updateField('metaTitle', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#111115]">SEO Meta Description</label>
          <textarea
            rows={2}
            value={draft.metaDescription}
            onChange={(e) => updateField('metaDescription', e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Logo URL</label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="text"
                value={draft.logoUrl}
                onChange={(e) => updateField('logoUrl', e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#6D28D9]"
              />
              <InlineMediaUploadButton
                kind="logo"
                label="Upload"
                onUploaded={(url) => updateField('logoUrl', url)}
                onError={(msg) => setNotice({ type: 'error', message: msg })}
              />
            </div>
            {draft.logoUrl && (
              <img
                src={resolveAssetUrl(draft.logoUrl)}
                alt="Logo preview"
                className="mt-2 h-10 w-10 rounded-lg border border-[#111115]/[0.08] bg-white object-contain p-1"
              />
            )}
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Favicon URL</label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="text"
                value={draft.faviconUrl}
                onChange={(e) => updateField('faviconUrl', e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#6D28D9]"
              />
              <InlineMediaUploadButton
                kind="favicon"
                label="Upload"
                onUploaded={(url) => updateField('faviconUrl', url)}
                onError={(msg) => setNotice({ type: 'error', message: msg })}
              />
            </div>
            {draft.faviconUrl && (
              <img
                src={resolveAssetUrl(draft.faviconUrl)}
                alt="Favicon preview"
                className="mt-2 h-10 w-10 rounded-lg border border-[#111115]/[0.08] bg-white object-contain p-1"
              />
            )}
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Homepage Banner URL</label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="text"
                value={draft.heroBannerUrl}
                onChange={(e) => updateField('heroBannerUrl', e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#6D28D9]"
              />
              <InlineMediaUploadButton
                kind="banner"
                label="Upload"
                onUploaded={(url) => updateField('heroBannerUrl', url)}
                onError={(msg) => setNotice({ type: 'error', message: msg })}
              />
            </div>
            {draft.heroBannerUrl && (
              <img
                src={resolveAssetUrl(draft.heroBannerUrl)}
                alt="Hero banner preview"
                className="mt-2 h-12 w-24 rounded-lg border border-[#111115]/[0.08] object-cover"
              />
            )}
          </div>
        </div>
      </section>

      {/* Homepage Hero & Featured Section */}
      <section className="optical-glass-surface space-y-5 rounded-2xl p-6">
        <h3 className="font-display text-[17px] font-semibold text-[#111115]">Homepage Content</h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Hero Studio Label</label>
            <input
              type="text"
              value={draft.heroBadge}
              onChange={(e) => updateField('heroBadge', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Hero Headline</label>
            <input
              type="text"
              value={draft.heroHeadline}
              onChange={(e) => updateField('heroHeadline', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#111115]">Hero Description</label>
          <textarea
            rows={2}
            value={draft.heroDescription}
            onChange={(e) => updateField('heroDescription', e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Hero Caption Kicker</label>
            <input
              type="text"
              value={draft.heroCaptionKicker}
              onChange={(e) => updateField('heroCaptionKicker', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Hero Caption Text</label>
            <input
              type="text"
              value={draft.heroCaptionText}
              onChange={(e) => updateField('heroCaptionText', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Featured Kicker</label>
            <input
              type="text"
              value={draft.featuredKicker}
              onChange={(e) => updateField('featuredKicker', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Featured Heading</label>
            <input
              type="text"
              value={draft.featuredHeading}
              onChange={(e) => updateField('featuredHeading', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>
        </div>
      </section>

      {/* About Page */}
      <section className="optical-glass-surface space-y-5 rounded-2xl p-6">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-display text-[17px] font-semibold text-[#111115]">About Page Content</h3>
          <button
            type="button"
            onClick={addPillar}
            className="optical-glass-button inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-medium text-[#5B21B6]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Pillar</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">About Kicker</label>
            <input
              type="text"
              value={draft.aboutKicker}
              onChange={(e) => updateField('aboutKicker', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">About Headline</label>
            <input
              type="text"
              value={draft.aboutHeadline}
              onChange={(e) => updateField('aboutHeadline', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#111115]">
            About Intro{' '}
            <span className="font-normal text-[#71717D]">
              (keep &quot;UNIQO STUDIO&quot; inside to preserve the private STUDIO entry trigger)
            </span>
          </label>
          <textarea
            rows={3}
            value={draft.aboutIntro}
            onChange={(e) => updateField('aboutIntro', e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
          />
        </div>

        <div className="space-y-3">
          {draft.aboutPillars.map((pillar, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-3 rounded-xl border border-[#111115]/[0.08] bg-white p-4 sm:grid-cols-12"
            >
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-[#71717D]">Number</label>
                <input
                  type="text"
                  value={pillar.number}
                  onChange={(e) => updatePillar(idx, { number: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#111115]/[0.12] px-2.5 py-1.5 text-[13px] outline-none focus:border-[#6D28D9]"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-[11px] text-[#71717D]">Title</label>
                <input
                  type="text"
                  value={pillar.title}
                  onChange={(e) => updatePillar(idx, { title: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#111115]/[0.12] px-2.5 py-1.5 text-[13px] outline-none focus:border-[#6D28D9]"
                />
              </div>
              <div className="sm:col-span-5">
                <label className="block text-[11px] text-[#71717D]">Description</label>
                <input
                  type="text"
                  value={pillar.description}
                  onChange={(e) => updatePillar(idx, { description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#111115]/[0.12] px-2.5 py-1.5 text-[13px] outline-none focus:border-[#6D28D9]"
                />
              </div>
              <div className="flex items-end justify-end sm:col-span-1">
                <button
                  type="button"
                  disabled={draft.aboutPillars.length <= 1}
                  onClick={() => removePillar(idx)}
                  aria-label="Remove pillar"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[#52525E] hover:bg-red-50 hover:text-red-700 disabled:opacity-40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact & Social Links */}
      <section className="optical-glass-surface space-y-5 rounded-2xl p-6">
        <h3 className="font-display text-[17px] font-semibold text-[#111115]">
          Contact Page &amp; Social Links
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Contact Headline</label>
            <input
              type="text"
              value={draft.contactHeadline}
              onChange={(e) => updateField('contactHeadline', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Contact Intro</label>
            <input
              type="text"
              value={draft.contactIntro}
              onChange={(e) => updateField('contactIntro', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">WhatsApp Display Number</label>
            <input
              type="text"
              value={draft.whatsappDisplay}
              onChange={(e) => updateField('whatsappDisplay', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">WhatsApp Direct URL</label>
            <input
              type="url"
              value={draft.whatsappUrl}
              onChange={(e) => updateField('whatsappUrl', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Instagram Handle</label>
            <input
              type="text"
              value={draft.instagramHandle}
              onChange={(e) => updateField('instagramHandle', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Instagram URL</label>
            <input
              type="url"
              value={draft.instagramUrl}
              onChange={(e) => updateField('instagramUrl', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-[13px] font-medium text-[#111115]">GitHub URL</label>
            <input
              type="url"
              value={draft.githubUrl}
              onChange={(e) => updateField('githubUrl', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>
        </div>
      </section>

      {/* Navigation Labels & Footer */}
      <section className="optical-glass-surface space-y-5 rounded-2xl p-6">
        <h3 className="font-display text-[17px] font-semibold text-[#111115]">
          Navigation Labels &amp; Footer
        </h3>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
          {(
            [
              ['home', 'Home'],
              ['limited', 'Limited'],
              ['selectedWorks', 'Selected Works'],
              ['custom', 'Custom'],
              ['about', 'About'],
              ['contact', 'Contact'],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="block text-[11px] font-medium text-[#71717D]">{label}</label>
              <input
                type="text"
                value={draft.navLabels[key]}
                onChange={(e) =>
                  updateField('navLabels', { ...draft.navLabels, [key]: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#6D28D9]"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="block text-[13px] font-medium text-[#111115]">Footer Description</label>
            <textarea
              rows={2}
              value={draft.footerDescription}
              onChange={(e) => updateField('footerDescription', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Footer Copyright Line</label>
            <input
              type="text"
              value={draft.footerCopyright}
              onChange={(e) => updateField('footerCopyright', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Footer Tagline</label>
            <input
              type="text"
              value={draft.footerTagline}
              onChange={(e) => updateField('footerTagline', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#6D28D9]"
            />
          </div>
        </div>
      </section>
    </form>
  );
};
