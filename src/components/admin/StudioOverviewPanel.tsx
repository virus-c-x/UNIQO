import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Download,
  RefreshCw,
  Save,
  ShieldCheck,
} from 'lucide-react';
import {
  fetchAllDesignsAdmin,
  fetchAllSelectedWorksAdmin,
  fetchCustomerRequestsAdmin,
  fetchMediaAssetsAdmin,
  saveWebsiteSettings,
  updateCustomerRequestAdmin,
  type AdminSessionInfo,
} from '../../lib/adminApi';
import { formatPrice } from '../../lib/api';
import { useSettings } from '../../lib/settingsContext';
import {
  isDiningCategory,
  normalizeLimitedCategory,
  type CustomerRequestRecord,
  type DesignEdition,
  type MediaAsset,
  type RequestStatus,
  type SelectedWork,
  type StudioControls,
} from '../../types/studio';
import { AdminNoticeBanner } from './AdminShared';

export type StudioAdminSection =
  | 'overview'
  | 'settings'
  | 'limited'
  | 'works'
  | 'media'
  | 'requests';

interface StudioOverviewPanelProps {
  session: AdminSessionInfo;
  onNavigateSection: (section: StudioAdminSection) => void;
}

const STATUS_OPTIONS: RequestStatus[] = ['New', 'In Review', 'Approved', 'Completed', 'Archived'];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function downloadJsonFile(filename: string, data: unknown): void {
  const jsonContent = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export const StudioOverviewPanel: React.FC<StudioOverviewPanelProps> = ({
  session,
  onNavigateSection,
}) => {
  const { settings, refreshSettings } = useSettings();
  const [controlsDraft, setControlsDraft] = useState<StudioControls>(settings.studioControls);
  const [savingControls, setSavingControls] = useState(false);

  const [designs, setDesigns] = useState<DesignEdition[]>([]);
  const [works, setWorks] = useState<SelectedWork[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [requests, setRequests] = useState<CustomerRequestRecord[]>([]);
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    setControlsDraft(settings.studioControls);
  }, [settings.studioControls]);

  const loadSnapshot = useCallback(async () => {
    setLoadingMetrics(true);
    try {
      const [designsRes, worksRes, mediaRes, requestsRes] = await Promise.all([
        fetchAllDesignsAdmin(),
        fetchAllSelectedWorksAdmin(),
        fetchMediaAssetsAdmin(),
        fetchCustomerRequestsAdmin(),
      ]);
      setDesigns(designsRes);
      setWorks(worksRes);
      setMedia(mediaRes);
      setRequests(requestsRes);
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to load studio telemetry.',
      });
    } finally {
      setLoadingMetrics(false);
    }
  }, []);

  useEffect(() => {
    void loadSnapshot();
  }, [loadSnapshot]);

  const stats = useMemo(() => {
    const availableDesigns = designs.filter((d) => d.status === 'Available');
    const soldDesigns = designs.filter((d) => d.status === 'Sold');
    const availableValue = availableDesigns.reduce((acc, d) => acc + d.price, 0);
    const soldValue = soldDesigns.reduce((acc, d) => acc + d.price, 0);

    const profileLinkEditions = designs.filter(
      (d) => normalizeLimitedCategory(d.category) === 'Profile Link'
    ).length;
    const diningEditions = designs.filter(
      (d) => normalizeLimitedCategory(d.category) === 'UNIQO Dining'
    ).length;

    const nonDiningWorks = works.filter((w) => !isDiningCategory(w.category));
    const publishedWorks = nonDiningWorks.filter((w) => w.published).length;
    const draftWorks = nonDiningWorks.length - publishedWorks;

    const newRequests = requests.filter((r) => r.status === 'New').length;
    const activeRequests = requests.filter(
      (r) => r.status === 'New' || r.status === 'In Review'
    ).length;
    const diningRequests = requests.filter((r) =>
      (r.websiteType ?? '').startsWith('UNIQO DINING')
    ).length;

    const totalMediaBytes = media.reduce((acc, m) => acc + m.sizeBytes, 0);

    return {
      availableCount: availableDesigns.length,
      soldCount: soldDesigns.length,
      availableValue,
      soldValue,
      profileLinkEditions,
      diningEditions,
      publishedWorks,
      draftWorks,
      totalRequests: requests.length,
      newRequests,
      activeRequests,
      diningRequests,
      mediaCount: media.length,
      totalMediaBytes,
    };
  }, [designs, works, media, requests]);

  const updateControl = <K extends keyof StudioControls>(key: K, value: StudioControls[K]) => {
    setControlsDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveControls = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingControls(true);
    setNotice(null);
    try {
      await saveWebsiteSettings({
        ...settings,
        studioControls: controlsDraft,
      });
      await refreshSettings();
      setNotice({ type: 'success', message: 'Storefront & division controls updated live.' });
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save storefront controls.',
      });
    } finally {
      setSavingControls(false);
    }
  };

  const handleQuickStatusChange = async (req: CustomerRequestRecord, status: RequestStatus) => {
    try {
      await updateCustomerRequestAdmin(req.id, { status });
      setRequests((prev) => prev.map((item) => (item.id === req.id ? { ...item, status } : item)));
      setNotice({ type: 'success', message: `${req.referenceId} marked ${status}.` });
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to update request status.',
      });
    }
  };

  const handleExportStudioBackup = () => {
    const timestamp = new Date().toISOString().slice(0, 10);
    downloadJsonFile(`uniqo-studio-backup-${timestamp}.json`, {
      exportedAt: new Date().toISOString(),
      exportedBy: session.email,
      settings,
      limitedDesigns: designs,
      selectedWorks: works,
      mediaAssetCount: media.length,
    });
    setNotice({ type: 'success', message: 'Studio configuration & catalog backup exported.' });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-[#111115]/[0.07] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#111115]">
            Studio Overview &amp; Controls
          </h2>
          <p className="mt-1 text-[14px] text-[#52525E]">
            Live catalog inventory, client intake queue, storefront visibility, and owner security controls.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void loadSnapshot()}
            disabled={loadingMetrics}
            className="optical-glass-button inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12px] font-medium text-[#111115] disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleExportStudioBackup}
            className="optical-glass-button inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12px] font-medium text-[#111115]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export Studio JSON</span>
          </button>
        </div>
      </div>

      {notice && (
        <AdminNoticeBanner
          type={notice.type}
          message={notice.message}
          onDismiss={() => setNotice(null)}
        />
      )}

      {/* Live Metrics Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="optical-glass-surface flex flex-col justify-between rounded-2xl p-5">
          <div>
            <p className="text-[12px] font-medium text-[#71717D]">Limited Editions</p>
            <p className="mt-2 font-display text-[28px] font-semibold tabular-nums text-[#111115]">
              {loadingMetrics ? '—' : `${stats.availableCount} / ${stats.availableCount + stats.soldCount}`}
            </p>
            <p className="mt-1 text-[12px] text-[#52525E] tabular-nums">
              {loadingMetrics
                ? 'Loading catalog…'
                : `${stats.profileLinkEditions} Profile Link · ${stats.diningEditions} UNIQO Dining`}
            </p>
            {!loadingMetrics && (
              <p className="mt-0.5 text-[11px] text-[#71717D] tabular-nums">
                {formatPrice(stats.availableValue)} available · {formatPrice(stats.soldValue)} retired
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('limited')}
            className="mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-[#111115] hover:underline"
          >
            <span>Manage Editions</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="optical-glass-surface flex flex-col justify-between rounded-2xl p-5">
          <div>
            <p className="text-[12px] font-medium text-[#71717D]">Requests &amp; Orders</p>
            <p className="mt-2 font-display text-[28px] font-semibold tabular-nums text-[#111115]">
              {loadingMetrics ? '—' : stats.totalRequests}
            </p>
            <p className="mt-1 text-[12px] text-[#52525E] tabular-nums">
              {loadingMetrics
                ? 'Loading inbox…'
                : `${stats.newRequests} new · ${stats.activeRequests} active · ${stats.diningRequests} Dining`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('requests')}
            className="mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-[#111115] hover:underline"
          >
            <span>Open Client Inbox</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="optical-glass-surface flex flex-col justify-between rounded-2xl p-5">
          <div>
            <p className="text-[12px] font-medium text-[#71717D]">Selected Works</p>
            <p className="mt-2 font-display text-[28px] font-semibold tabular-nums text-[#111115]">
              {loadingMetrics ? '—' : stats.publishedWorks}
            </p>
            <p className="mt-1 text-[12px] text-[#52525E] tabular-nums">
              {loadingMetrics
                ? 'Loading portfolio…'
                : `${stats.publishedWorks} published · ${stats.draftWorks} draft`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('works')}
            className="mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-[#111115] hover:underline"
          >
            <span>Manage Selected Works</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="optical-glass-surface flex flex-col justify-between rounded-2xl p-5">
          <div>
            <p className="text-[12px] font-medium text-[#71717D]">Media Library</p>
            <p className="mt-2 font-display text-[28px] font-semibold tabular-nums text-[#111115]">
              {loadingMetrics ? '—' : stats.mediaCount}
            </p>
            <p className="mt-1 text-[12px] text-[#52525E] tabular-nums">
              {loadingMetrics ? 'Loading storage…' : `${formatBytes(stats.totalMediaBytes)} total stored`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateSection('media')}
            className="mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-[#111115] hover:underline"
          >
            <span>Open Library</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Storefront & Division Controls */}
      <form onSubmit={handleSaveControls} className="optical-glass-surface space-y-6 rounded-2xl p-6">
        <div className="flex flex-col gap-3 border-b border-[#111115]/[0.07] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-[18px] font-semibold text-[#111115]">
              Storefront, Slider &amp; Division Controls
            </h3>
            <p className="mt-0.5 text-[13px] text-[#52525E]">
              Control banner slider playback, UNIQO DINING storefront visibility, homepage sections, and intake availability.
            </p>
          </div>
          <button
            type="submit"
            disabled={savingControls}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#111115] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#27272F] disabled:opacity-60"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{savingControls ? 'Applying…' : 'Apply Controls'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#111115]/[0.08] bg-white p-4">
            <div>
              <span className="block text-[13px] font-medium text-[#111115]">
                Auto-rotate Homepage Banner Slider
              </span>
              <span className="mt-0.5 block text-[12px] text-[#71717D]">
                Smoothly alternates between UNIQO and UNIQO DINING banners.
              </span>
            </div>
            <input
              type="checkbox"
              checked={controlsDraft.sliderAutoPlay}
              onChange={(e) => updateControl('sliderAutoPlay', e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#111115]"
            />
          </label>

          <div className="rounded-xl border border-[#111115]/[0.08] bg-white p-4">
            <label htmlFor="slider-interval-select" className="block text-[13px] font-medium text-[#111115]">
              Banner Slide Duration
            </label>
            <div className="mt-2 flex items-center gap-3">
              <select
                id="slider-interval-select"
                value={controlsDraft.sliderIntervalMs}
                onChange={(e) => updateControl('sliderIntervalMs', Number(e.target.value))}
                className="w-full rounded-lg border border-[#111115]/[0.12] bg-white px-3 py-1.5 text-[13px] outline-none focus:border-[#111115]"
              >
                <option value={4000}>4 seconds (Fast)</option>
                <option value={5000}>5 seconds (Recommended)</option>
                <option value={6500}>6.5 seconds (Balanced)</option>
                <option value={8500}>8.5 seconds (Relaxed)</option>
                <option value={11000}>11 seconds (Editorial)</option>
              </select>
            </div>
          </div>

          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#111115]/[0.08] bg-white p-4">
            <div>
              <span className="block text-[13px] font-medium text-[#111115]">
                Show UNIQO DINING in Navigation
              </span>
              <span className="mt-0.5 block text-[12px] text-[#71717D]">
                Displays the UNIQO DINING link in top header and footer navigation.
              </span>
            </div>
            <input
              type="checkbox"
              checked={controlsDraft.showDiningInNav}
              onChange={(e) => updateControl('showDiningInNav', e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#111115]"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#111115]/[0.08] bg-white p-4">
            <div>
              <span className="block text-[13px] font-medium text-[#111115]">
                Show UNIQO DINING Spotlight on Homepage
              </span>
              <span className="mt-0.5 block text-[12px] text-[#71717D]">
                Renders the dedicated QR code restaurant &amp; café menu section on Home.
              </span>
            </div>
            <input
              type="checkbox"
              checked={controlsDraft.showDiningOnHome}
              onChange={(e) => updateControl('showDiningOnHome', e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#111115]"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#111115]/[0.08] bg-white p-4">
            <div>
              <span className="block text-[13px] font-medium text-[#111115]">
                Show Specialties Grid on Homepage
              </span>
              <span className="mt-0.5 block text-[12px] text-[#71717D]">
                Displays Personal, Creator, and Business Link-in-Bio overview cards.
              </span>
            </div>
            <input
              type="checkbox"
              checked={controlsDraft.showSpecialtiesOnHome}
              onChange={(e) => updateControl('showSpecialtiesOnHome', e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#111115]"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#111115]/[0.08] bg-white p-4">
            <div>
              <span className="block text-[13px] font-medium text-[#111115]">
                Show Featured Limited Editions on Homepage
              </span>
              <span className="mt-0.5 block text-[12px] text-[#71717D]">
                Displays featured One-of-One designs below the specialties grid.
              </span>
            </div>
            <input
              type="checkbox"
              checked={controlsDraft.showFeaturedLimitedOnHome}
              onChange={(e) => updateControl('showFeaturedLimitedOnHome', e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#111115]"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#111115]/[0.08] bg-white p-4">
            <div>
              <span className="block text-[13px] font-medium text-[#111115]">
                Accept Custom Link-in-Bio Commissions
              </span>
              <span className="mt-0.5 block text-[12px] text-[#71717D]">
                Uncheck to pause new submissions on the Custom Request page.
              </span>
            </div>
            <input
              type="checkbox"
              checked={controlsDraft.acceptingCustomOrders}
              onChange={(e) => updateControl('acceptingCustomOrders', e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#111115]"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-[#111115]/[0.08] bg-white p-4">
            <div>
              <span className="block text-[13px] font-medium text-[#111115]">
                Accept UNIQO DINING Venue Inquiries
              </span>
              <span className="mt-0.5 block text-[12px] text-[#71717D]">
                Controls the venue deployment commission form on /dining.
              </span>
            </div>
            <input
              type="checkbox"
              checked={controlsDraft.acceptingDiningOrders}
              onChange={(e) => updateControl('acceptingDiningOrders', e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#111115]"
            />
          </label>
        </div>

        <div>
          <label htmlFor="studio-notice-input" className="block text-[13px] font-medium text-[#111115]">
            Homepage Studio Notice Banner <span className="font-normal text-[#71717D]">(leave blank to hide)</span>
          </label>
          <input
            id="studio-notice-input"
            type="text"
            value={controlsDraft.studioNotice}
            onChange={(e) => updateControl('studioNotice', e.target.value)}
            placeholder="e.g. Booking bespoke Link-in-Bio builds & UNIQO DINING deployments for Q2."
            className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[14px] outline-none focus:border-[#111115]"
          />
        </div>
      </form>

      {/* Two-Column Bottom Row: Recent Requests Triage + Owner Security Verification */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="optical-glass-surface rounded-2xl p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-3 border-b border-[#111115]/[0.07] pb-4">
            <h3 className="font-display text-[17px] font-semibold text-[#111115]">
              Recent Client Requests
            </h3>
            <button
              type="button"
              onClick={() => onNavigateSection('requests')}
              className="text-[12px] font-medium text-[#111115] hover:underline"
            >
              View All
            </button>
          </div>

          {loadingMetrics ? (
            <div className="mt-4 space-y-2.5">
              <div className="skeleton-shimmer h-12 rounded-xl" />
              <div className="skeleton-shimmer h-12 rounded-xl" />
            </div>
          ) : requests.length === 0 ? (
            <p className="mt-4 text-[13px] text-[#52525E]">No client requests logged yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#111115]/[0.06]">
              {requests.slice(0, 5).map((req) => (
                <div
                  key={req.id}
                  className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#71717D]">
                      <span className="font-mono text-[#111115]">{req.referenceId}</span>
                      <span>·</span>
                      <span>
                        {(req.websiteType ?? '').startsWith('UNIQO DINING')
                          ? 'UNIQO DINING'
                          : req.requestType.toUpperCase()}
                      </span>
                    </div>
                    <p className="truncate text-[14px] font-medium text-[#111115]">
                      {req.clientName}
                      {req.websiteName ? ` — ${req.websiteName}` : req.designName ? ` — ${req.designName}` : ''}
                    </p>
                  </div>

                  <select
                    aria-label={`Quick status for ${req.referenceId}`}
                    value={req.status}
                    onChange={(e) => handleQuickStatusChange(req, e.target.value as RequestStatus)}
                    className="min-h-[34px] shrink-0 rounded-lg border border-[#111115]/[0.12] bg-white px-2.5 py-1 text-[12px] font-medium outline-none focus:border-[#111115]"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="optical-glass-surface rounded-2xl p-6 lg:col-span-5">
          <div className="flex items-center gap-2.5 border-b border-[#111115]/[0.07] pb-4">
            <ShieldCheck className="h-5 w-5 text-[#111115]" aria-hidden="true" />
            <h3 className="font-display text-[17px] font-semibold text-[#111115]">
              Verified Owner Session
            </h3>
          </div>

          <dl className="mt-4 space-y-3 text-[13px]">
            <div>
              <dt className="text-[11px] text-[#71717D]">Authenticated Account</dt>
              <dd className="mt-0.5 font-medium text-[#111115] break-all">{session.email}</dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#71717D]">Verified Studio Role</dt>
              <dd className="mt-0.5 font-mono text-[12px] uppercase text-[#111115]">{session.role}</dd>
            </div>
            <div>
              <dt className="text-[11px] text-[#71717D]">Access Enforcement</dt>
              <dd className="mt-0.5 text-[12px] leading-relaxed text-[#52525E]">
                Verified against Supabase Auth and <span className="font-mono text-[#111115]">public.admin_users</span> RLS policy. Public admin signup is disabled; only studio owners can edit live settings or inspect private client briefs.
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => onNavigateSection('settings')}
            className="optical-glass-button mt-5 inline-flex min-h-[38px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-[12px] font-medium text-[#111115]"
          >
            <span>Edit Banners &amp; UNIQO DINING Copy</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
