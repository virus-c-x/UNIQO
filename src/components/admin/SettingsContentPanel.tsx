import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from 'lucide-react';
import { saveWebsiteSettings } from '../../lib/adminApi';
import { resolveAssetUrl } from '../../lib/assets';
import { useSettings } from '../../lib/settingsContext';
import type {
  AboutPillar,
  DiningSettings,
  HeroSlideItem,
  StudioControls,
  WebsiteSettings,
} from '../../types/studio';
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

  const updateControls = (patch: Partial<StudioControls>) => {
    setDraft((prev) => ({
      ...prev,
      studioControls: { ...prev.studioControls, ...patch },
    }));
  };

  const updateSpecialtyItem = (index: number, value: string) => {
    setDraft((prev) => ({
      ...prev,
      studioControls: {
        ...prev.studioControls,
        specialtiesItems: prev.studioControls.specialtiesItems.map((item, idx) =>
          idx === index ? value : item
        ),
      },
    }));
  };

  const addSpecialtyItem = () => {
    setDraft((prev) => ({
      ...prev,
      studioControls: {
        ...prev.studioControls,
        specialtiesItems: [...prev.studioControls.specialtiesItems, 'New Profile Service'],
      },
    }));
  };

  const removeSpecialtyItem = (index: number) => {
    if (draft.studioControls.specialtiesItems.length <= 1) return;
    setDraft((prev) => ({
      ...prev,
      studioControls: {
        ...prev.studioControls,
        specialtiesItems: prev.studioControls.specialtiesItems.filter((_, idx) => idx !== index),
      },
    }));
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

  const updateSlide = (index: number, patch: Partial<HeroSlideItem>) => {
    setDraft((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.map((s, idx) => (idx === index ? { ...s, ...patch } : s)),
    }));
  };

  const addSlide = () => {
    setDraft((prev) => ({
      ...prev,
      heroSlides: [
        ...prev.heroSlides,
        {
          id: `slide-${Date.now()}`,
          badge: 'UNIQO STUDIO',
          kicker: 'Featured Release',
          title: 'New Homepage Banner',
          subtitle: 'Exclusive digital design highlight',
          imageUrl: prev.heroBannerUrl,
          imageAlt: 'UNIQO featured banner showcase',
          targetPath: '/limited',
          ctaLabel: 'Explore Limited',
        },
      ],
    }));
  };

  const removeSlide = (index: number) => {
    if (draft.heroSlides.length <= 1) return;
    setDraft((prev) => ({
      ...prev,
      heroSlides: prev.heroSlides.filter((_, idx) => idx !== index),
    }));
  };

  const moveSlide = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= draft.heroSlides.length) return;
    setDraft((prev) => {
      const next = [...prev.heroSlides];
      const [moved] = next.splice(index, 1);
      next.splice(nextIdx, 0, moved);
      return { ...prev, heroSlides: next };
    });
  };

  const updateDining = (patch: Partial<DiningSettings>) => {
    setDraft((prev) => ({
      ...prev,
      dining: { ...prev.dining, ...patch },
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
            Manage brand logos, homepage sections, banner slider, UNIQO DINING showcase copy, contact links, navigation, and metadata.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#111115] px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#27272F] disabled:opacity-60"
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
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Browser Page Title</label>
            <input
              type="text"
              value={draft.metaTitle}
              onChange={(e) => updateField('metaTitle', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#111115]">SEO Meta Description</label>
          <textarea
            rows={2}
            value={draft.metaDescription}
            onChange={(e) => updateField('metaDescription', e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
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
                className="min-w-0 flex-1 rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#111115]"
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
                className="min-w-0 flex-1 rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#111115]"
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
                className="min-w-0 flex-1 rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#111115]"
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

      {/* Homepage Hero, CTAs, Specialties & Featured Section */}
      <section className="optical-glass-surface space-y-5 rounded-2xl p-6">
        <h3 className="font-display text-[17px] font-semibold text-[#111115]">
          Homepage Hero, Buttons &amp; Specialties
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Hero Studio Label</label>
            <input
              type="text"
              value={draft.heroBadge}
              onChange={(e) => updateField('heroBadge', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Hero Headline</label>
            <input
              type="text"
              value={draft.heroHeadline}
              onChange={(e) => updateField('heroHeadline', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#111115]">Hero Description</label>
          <textarea
            rows={2}
            value={draft.heroDescription}
            onChange={(e) => updateField('heroDescription', e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Primary CTA Button Label</label>
            <input
              type="text"
              value={draft.studioControls.homePrimaryCtaLabel}
              onChange={(e) => updateControls({ homePrimaryCtaLabel: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Secondary CTA Button Label</label>
            <input
              type="text"
              value={draft.studioControls.homeSecondaryCtaLabel}
              onChange={(e) => updateControls({ homeSecondaryCtaLabel: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Featured Kicker</label>
            <input
              type="text"
              value={draft.featuredKicker}
              onChange={(e) => updateField('featuredKicker', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Featured Heading</label>
            <input
              type="text"
              value={draft.featuredHeading}
              onChange={(e) => updateField('featuredHeading', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Specialties Section Kicker</label>
            <input
              type="text"
              value={draft.studioControls.specialtiesKicker}
              onChange={(e) => updateControls({ specialtiesKicker: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Specialties Section Heading</label>
            <input
              type="text"
              value={draft.studioControls.specialtiesHeading}
              onChange={(e) => updateControls({ specialtiesHeading: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
        </div>

        <div className="space-y-3 border-t border-[#111115]/[0.07] pt-4">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#111115]">
              Homepage Specialties List ({draft.studioControls.specialtiesItems.length})
            </span>
            <button
              type="button"
              onClick={addSpecialtyItem}
              className="optical-glass-button inline-flex min-h-[34px] items-center gap-1 rounded-xl px-3 py-1 text-[12px] font-medium text-[#111115]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Specialty</span>
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {draft.studioControls.specialtiesItems.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => updateSpecialtyItem(idx, e.target.value)}
                  className="min-w-0 flex-1 rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#111115]"
                />
                <button
                  type="button"
                  disabled={draft.studioControls.specialtiesItems.length <= 1}
                  onClick={() => removeSpecialtyItem(idx)}
                  aria-label="Remove specialty"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#52525E] hover:bg-red-50 hover:text-red-700 disabled:opacity-40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Homepage Animated Banner Slider */}
      <section className="optical-glass-surface space-y-5 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-[17px] font-semibold text-[#111115]">
              Homepage Banner Slider ({draft.heroSlides.length})
            </h3>
            <p className="mt-0.5 text-[12px] text-[#52525E]">
              Manage automatically rotating banners on the homepage (including UNIQO and UNIQO DINING).
            </p>
          </div>
          <button
            type="button"
            onClick={addSlide}
            className="optical-glass-button inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-medium text-[#111115]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Slide</span>
          </button>
        </div>

        <div className="space-y-4">
          {draft.heroSlides.map((slide, idx) => (
            <div
              key={slide.id}
              className="space-y-4 rounded-xl border border-[#111115]/[0.08] bg-white p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#111115]/[0.06] pb-3">
                <span className="font-mono text-[12px] font-semibold text-[#111115]">
                  Slide {idx + 1} · {slide.badge}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSlide(idx, -1)}
                    aria-label="Move slide up"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#111115]/[0.1] text-[#52525E] hover:text-[#111115] disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === draft.heroSlides.length - 1}
                    onClick={() => moveSlide(idx, 1)}
                    aria-label="Move slide down"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#111115]/[0.1] text-[#52525E] hover:text-[#111115] disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={draft.heroSlides.length <= 1}
                    onClick={() => removeSlide(idx)}
                    aria-label="Remove slide"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#111115]/[0.1] text-[#52525E] hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-35"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#71717D]">Slide Badge</label>
                  <input
                    type="text"
                    value={slide.badge}
                    onChange={(e) => updateSlide(idx, { badge: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#111115]/[0.12] px-3 py-1.5 text-[13px] outline-none focus:border-[#111115]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#71717D]">Kicker</label>
                  <input
                    type="text"
                    value={slide.kicker}
                    onChange={(e) => updateSlide(idx, { kicker: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#111115]/[0.12] px-3 py-1.5 text-[13px] outline-none focus:border-[#111115]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#71717D]">Target Route</label>
                  <input
                    type="text"
                    value={slide.targetPath}
                    onChange={(e) => updateSlide(idx, { targetPath: e.target.value })}
                    placeholder="/limited or /dining"
                    className="mt-1 w-full rounded-lg border border-[#111115]/[0.12] px-3 py-1.5 font-mono text-[12px] outline-none focus:border-[#111115]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#71717D]">Title</label>
                  <input
                    type="text"
                    value={slide.title}
                    onChange={(e) => updateSlide(idx, { title: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#111115]/[0.12] px-3 py-1.5 text-[13px] outline-none focus:border-[#111115]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#71717D]">Subtitle</label>
                  <input
                    type="text"
                    value={slide.subtitle}
                    onChange={(e) => updateSlide(idx, { subtitle: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#111115]/[0.12] px-3 py-1.5 text-[13px] outline-none focus:border-[#111115]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#71717D]">CTA Label</label>
                  <input
                    type="text"
                    value={slide.ctaLabel}
                    onChange={(e) => updateSlide(idx, { ctaLabel: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-[#111115]/[0.12] px-3 py-1.5 text-[13px] outline-none focus:border-[#111115]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-medium text-[#71717D]">Banner Image URL</label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="text"
                      value={slide.imageUrl}
                      onChange={(e) => updateSlide(idx, { imageUrl: e.target.value })}
                      className="min-w-0 flex-1 rounded-lg border border-[#111115]/[0.12] px-3 py-1.5 text-[12px] outline-none focus:border-[#111115]"
                    />
                    <InlineMediaUploadButton
                      kind="banner"
                      label="Upload"
                      onUploaded={(url) => updateSlide(idx, { imageUrl: url })}
                      onError={(msg) => setNotice({ type: 'error', message: msg })}
                    />
                  </div>
                </div>
                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <label className="block text-[11px] font-medium text-[#71717D]">Image Alt Text</label>
                    <input
                      type="text"
                      value={slide.imageAlt}
                      onChange={(e) => updateSlide(idx, { imageAlt: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-[#111115]/[0.12] px-3 py-1.5 text-[12px] outline-none focus:border-[#111115]"
                    />
                  </div>
                  {slide.imageUrl && (
                    <img
                      src={resolveAssetUrl(slide.imageUrl)}
                      alt={slide.imageAlt || slide.title}
                      className="h-10 w-20 shrink-0 rounded-lg border border-[#111115]/[0.08] object-cover"
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* UNIQO DINING Division Content (Strict QR Code Menu Focus) */}
      <section className="optical-glass-surface space-y-5 rounded-2xl p-6">
        <div>
          <h3 className="font-display text-[17px] font-semibold text-[#111115]">
            UNIQO DINING Division (/dining)
          </h3>
          <p className="mt-0.5 text-[12px] text-[#52525E]">
            Control the UNIQO DINING header logo, promotional banner, service request CTA button, and dining projects showcase headings.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">
              UNIQO DINING Custom Header Logo URL <span className="font-normal text-[#71717D]">(optional)</span>
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="text"
                value={draft.dining.logoUrl}
                onChange={(e) => updateDining({ logoUrl: e.target.value })}
                placeholder="Leave blank to use geometric UNIQO DINING mark"
                className="min-w-0 flex-1 rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#111115]"
              />
              <InlineMediaUploadButton
                kind="logo"
                label="Upload"
                onUploaded={(url) => updateDining({ logoUrl: url })}
                onError={(msg) => setNotice({ type: 'error', message: msg })}
              />
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Service Request Button Label</label>
            <input
              type="text"
              value={draft.dining.ctaLabel}
              onChange={(e) => updateDining({ ctaLabel: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Division Kicker</label>
            <input
              type="text"
              value={draft.dining.kicker}
              onChange={(e) => updateDining({ kicker: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Division Headline</label>
            <input
              type="text"
              value={draft.dining.headline}
              onChange={(e) => updateDining({ headline: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#111115]">Division Description</label>
          <textarea
            rows={2}
            value={draft.dining.description}
            onChange={(e) => updateDining({ description: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">DINING Promotional Banner Image</label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="text"
                value={draft.dining.bannerUrl}
                onChange={(e) => updateDining({ bannerUrl: e.target.value })}
                className="min-w-0 flex-1 rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#111115]"
              />
              <InlineMediaUploadButton
                kind="banner"
                label="Upload"
                onUploaded={(url) => updateDining({ bannerUrl: url })}
                onError={(msg) => setNotice({ type: 'error', message: msg })}
              />
            </div>
            {draft.dining.bannerUrl && (
              <img
                src={resolveAssetUrl(draft.dining.bannerUrl)}
                alt={draft.dining.bannerAlt || 'UNIQO DINING banner'}
                className="mt-2 h-14 w-28 rounded-lg border border-[#111115]/[0.08] object-cover"
              />
            )}
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Homepage DINING Spotlight Image</label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="text"
                value={draft.dining.showcaseImageUrl}
                onChange={(e) => updateDining({ showcaseImageUrl: e.target.value })}
                className="min-w-0 flex-1 rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#111115]"
              />
              <InlineMediaUploadButton
                kind="project_media"
                label="Upload"
                onUploaded={(url) => updateDining({ showcaseImageUrl: url })}
                onError={(msg) => setNotice({ type: 'error', message: msg })}
              />
            </div>
            {draft.dining.showcaseImageUrl && (
              <img
                src={resolveAssetUrl(draft.dining.showcaseImageUrl)}
                alt="UNIQO DINING spotlight"
                className="mt-2 h-14 w-28 rounded-lg border border-[#111115]/[0.08] object-cover"
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Banner Alt Text</label>
            <input
              type="text"
              value={draft.dining.bannerAlt}
              onChange={(e) => updateDining({ bannerAlt: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Projects Showcase Kicker</label>
            <input
              type="text"
              value={draft.dining.projectsKicker}
              onChange={(e) => updateDining({ projectsKicker: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Projects Showcase Heading</label>
            <input
              type="text"
              value={draft.dining.projectsHeading}
              onChange={(e) => updateDining({ projectsHeading: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#111115]">Projects Showcase Description</label>
          <textarea
            rows={2}
            value={draft.dining.projectsDescription}
            onChange={(e) => updateDining({ projectsDescription: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
          />
        </div>
      </section>

      {/* About Page */}
      <section className="optical-glass-surface space-y-5 rounded-2xl p-6">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-display text-[17px] font-semibold text-[#111115]">About Page Content</h3>
          <button
            type="button"
            onClick={addPillar}
            className="optical-glass-button inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-medium text-[#111115]"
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
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">About Headline</label>
            <input
              type="text"
              value={draft.aboutHeadline}
              onChange={(e) => updateField('aboutHeadline', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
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
            className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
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
                  className="mt-1 w-full rounded-lg border border-[#111115]/[0.12] px-2.5 py-1.5 text-[13px] outline-none focus:border-[#111115]"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-[11px] text-[#71717D]">Title</label>
                <input
                  type="text"
                  value={pillar.title}
                  onChange={(e) => updatePillar(idx, { title: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#111115]/[0.12] px-2.5 py-1.5 text-[13px] outline-none focus:border-[#111115]"
                />
              </div>
              <div className="sm:col-span-5">
                <label className="block text-[11px] text-[#71717D]">Description</label>
                <input
                  type="text"
                  value={pillar.description}
                  onChange={(e) => updatePillar(idx, { description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#111115]/[0.12] px-2.5 py-1.5 text-[13px] outline-none focus:border-[#111115]"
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
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Contact Intro</label>
            <input
              type="text"
              value={draft.contactIntro}
              onChange={(e) => updateField('contactIntro', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">WhatsApp Display Number</label>
            <input
              type="text"
              value={draft.whatsappDisplay}
              onChange={(e) => updateField('whatsappDisplay', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">WhatsApp Direct URL</label>
            <input
              type="url"
              value={draft.whatsappUrl}
              onChange={(e) => updateField('whatsappUrl', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Instagram Handle</label>
            <input
              type="text"
              value={draft.instagramHandle}
              onChange={(e) => updateField('instagramHandle', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Instagram URL</label>
            <input
              type="url"
              value={draft.instagramUrl}
              onChange={(e) => updateField('instagramUrl', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-[13px] font-medium text-[#111115]">GitHub URL</label>
            <input
              type="url"
              value={draft.githubUrl}
              onChange={(e) => updateField('githubUrl', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
        </div>
      </section>

      {/* Navigation Labels & Footer */}
      <section className="optical-glass-surface space-y-5 rounded-2xl p-6">
        <h3 className="font-display text-[17px] font-semibold text-[#111115]">
          Navigation Labels &amp; Footer
        </h3>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {(
            [
              ['home', 'Home'],
              ['limited', 'Limited'],
              ['dining', 'UNIQO DINING'],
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
                className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#111115]"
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
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Footer Copyright Line</label>
            <input
              type="text"
              value={draft.footerCopyright}
              onChange={(e) => updateField('footerCopyright', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#111115]">Footer Tagline</label>
            <input
              type="text"
              value={draft.footerTagline}
              onChange={(e) => updateField('footerTagline', e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>
        </div>
      </section>
    </form>
  );
};
