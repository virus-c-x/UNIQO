import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Copy, Edit3, Lock, Plus, Search, Trash2, Unlock } from 'lucide-react';
import {
  deleteLimitedDesignAdmin,
  fetchAllDesignsAdmin,
  toggleDesignStatusAdmin,
  upsertLimitedDesign,
  type UpsertDesignInput,
} from '../../lib/adminApi';
import { formatPrice } from '../../lib/api';
import { resolveAssetUrl } from '../../lib/assets';
import {
  LIMITED_PROJECT_CATEGORIES,
  normalizeLimitedCategory,
  type DesignEdition,
  type LimitedProjectCategory,
} from '../../types/studio';
import { AdminNoticeBanner, ConfirmDialog, InlineMediaUploadButton } from './AdminShared';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const EMPTY_FORM: UpsertDesignInput = {
  slug: '',
  editionNumber: '01',
  name: '',
  category: 'Profile Link',
  price: 1200,
  status: 'Available',
  featured: false,
  shortDescription: '',
  fullDescription: '',
  deliverables: [
    'Complete production codebase (TypeScript + responsive layout)',
    'Exclusive One-of-One ownership transfer — permanently retired upon sale',
  ],
  architectureNotes: '',
  previewImage: '',
  demoVideoUrl: null,
  previewHtml: '',
  sortOrder: 0,
};

export const LimitedManagerPanel: React.FC = () => {
  const [designs, setDesigns] = useState<DesignEdition[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Available' | 'Sold'>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | LimitedProjectCategory>('All');

  const [editing, setEditing] = useState<UpsertDesignInput | null>(null);
  const [deliverablesText, setDeliverablesText] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<DesignEdition | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadDesigns = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAllDesignsAdmin();
      setDesigns(list);
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to load Limited editions.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDesigns();
  }, [loadDesigns]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return designs.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && normalizeLimitedCategory(item.category) !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        normalizeLimitedCategory(item.category).toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
      );
    });
  }, [designs, search, statusFilter, categoryFilter]);

  const openCreate = () => {
    const nextNum = String(designs.length + 1).padStart(2, '0');
    const initial: UpsertDesignInput = {
      ...EMPTY_FORM,
      editionNumber: nextNum,
      category: categoryFilter === 'UNIQO Dining' ? 'UNIQO Dining' : 'Profile Link',
      sortOrder: designs.length + 1,
    };
    setEditing(initial);
    setDeliverablesText(initial.deliverables.join('\n'));
    setNotice(null);
  };

  const openEdit = (d: DesignEdition) => {
    setEditing({
      id: d.id,
      slug: d.slug,
      editionNumber: d.editionNumber,
      name: d.name,
      category: normalizeLimitedCategory(d.category),
      price: d.price,
      status: d.status,
      featured: d.featured,
      shortDescription: d.shortDescription,
      fullDescription: d.fullDescription,
      deliverables: d.deliverables,
      architectureNotes: d.architectureNotes,
      previewImage: d.previewImage,
      demoVideoUrl: d.demoVideoUrl,
      previewHtml: d.previewHtml,
      sortOrder: d.sortOrder ?? 0,
    });
    setDeliverablesText(d.deliverables.join('\n'));
    setNotice(null);
  };

  const openDuplicate = (d: DesignEdition) => {
    const nextNum = String(designs.length + 1).padStart(2, '0');
    setEditing({
      slug: `${d.slug}-copy`,
      editionNumber: nextNum,
      name: `${d.name} Copy`,
      category: normalizeLimitedCategory(d.category),
      price: d.price,
      status: 'Available',
      featured: false,
      shortDescription: d.shortDescription,
      fullDescription: d.fullDescription,
      deliverables: d.deliverables,
      architectureNotes: d.architectureNotes,
      previewImage: d.previewImage,
      demoVideoUrl: d.demoVideoUrl,
      previewHtml: d.previewHtml,
      sortOrder: designs.length + 1,
    });
    setDeliverablesText(d.deliverables.join('\n'));
    setNotice({
      type: 'success',
      message: `Drafted copy of ${d.name}. Adjust slug/name and save to publish.`,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.name.trim() || !editing.slug.trim() || !editing.previewImage.trim()) {
      setNotice({
        type: 'error',
        message: 'Name, slug, and preview image URL are required.',
      });
      return;
    }

    setSaving(true);
    setNotice(null);
    try {
      const deliverables = deliverablesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      await upsertLimitedDesign({ ...editing, deliverables });
      setEditing(null);
      await loadDesigns();
      setNotice({ type: 'success', message: 'Limited edition saved.' });
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save edition.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (item: DesignEdition) => {
    const nextStatus = item.status === 'Available' ? 'Sold' : 'Available';
    try {
      await toggleDesignStatusAdmin(item.id, nextStatus);
      await loadDesigns();
      setNotice({
        type: 'success',
        message: `${item.name} marked as ${nextStatus}.`,
      });
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to update status.',
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteLimitedDesignAdmin(deleteTarget.id);
      setDeleteTarget(null);
      await loadDesigns();
      setNotice({ type: 'success', message: 'Edition deleted.' });
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to delete edition.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const toggleSelectId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkStatus = async (nextStatus: 'Available' | 'Sold') => {
    if (selectedIds.length === 0) return;
    setBulkBusy(true);
    try {
      await Promise.all(selectedIds.map((id) => toggleDesignStatusAdmin(id, nextStatus)));
      setSelectedIds([]);
      await loadDesigns();
      setNotice({
        type: 'success',
        message: `Updated ${selectedIds.length} selected edition(s) to ${nextStatus}.`,
      });
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to apply bulk status update.',
      });
    } finally {
      setBulkBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#111115]/[0.07] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#111115]">
            Limited Editions Management
          </h2>
          <p className="mt-1 text-[14px] text-[#52525E]">
            Central management for all One-of-One projects. Choose <span className="font-medium text-[#111115]">Profile Link</span> for the Limited Edition page or <span className="font-medium text-[#111115]">UNIQO Dining</span> for the UNIQO Dining page.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#111115] px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#27272F]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Edition</span>
        </button>
      </div>

      {notice && (
        <AdminNoticeBanner
          type={notice.type}
          message={notice.message}
          onDismiss={() => setNotice(null)}
        />
      )}

      {editing && (
        <form onSubmit={handleSave} className="optical-glass-surface space-y-5 rounded-2xl p-6">
          <div className="flex items-center justify-between border-b border-[#111115]/[0.07] pb-4">
            <h3 className="font-display text-[18px] font-semibold text-[#111115]">
              {editing.id ? `Edit ${editing.name}` : 'New One-of-One Edition'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-[13px] font-medium text-[#52525E] hover:text-[#111115]"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-[12px] font-medium text-[#111115]">Design Name *</label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => {
                  const val = e.target.value;
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          name: val,
                          slug: prev.id ? prev.slug : slugify(val),
                        }
                      : null
                  );
                }}
                className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 text-[14px] outline-none focus:border-[#111115]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#111115]">URL Slug *</label>
              <input
                type="text"
                required
                value={editing.slug}
                onChange={(e) =>
                  setEditing((prev) => (prev ? { ...prev, slug: slugify(e.target.value) } : null))
                }
                className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 font-mono text-[13px] outline-none focus:border-[#111115]"
              />
            </div>

            <div>
              <label htmlFor="limited-category-select" className="block text-[12px] font-medium text-[#111115]">
                Category *
              </label>
              <select
                id="limited-category-select"
                required
                value={normalizeLimitedCategory(editing.category)}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev ? { ...prev, category: e.target.value as LimitedProjectCategory } : null
                  )
                }
                className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 text-[14px] font-medium outline-none focus:border-[#111115]"
              >
                {LIMITED_PROJECT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-[#71717D]">
                {normalizeLimitedCategory(editing.category) === 'UNIQO Dining'
                  ? 'Appears exclusively on /dining.'
                  : 'Appears on the UNIQO Limited Edition page (/limited).'}
              </p>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#111115]">Edition No.</label>
              <input
                type="text"
                value={editing.editionNumber}
                onChange={(e) =>
                  setEditing((prev) => (prev ? { ...prev, editionNumber: e.target.value } : null))
                }
                className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 text-[14px] outline-none focus:border-[#111115]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#111115]">Price (USD)</label>
              <input
                type="number"
                min={0}
                value={editing.price}
                onChange={(e) =>
                  setEditing((prev) => (prev ? { ...prev, price: Number(e.target.value) } : null))
                }
                className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 text-[14px] outline-none focus:border-[#111115]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-medium text-[#111115]">Status</label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, status: e.target.value as 'Available' | 'Sold' } : null
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-2 text-[14px] outline-none focus:border-[#111115]"
                >
                  <option value="Available">Available</option>
                  <option value="Sold">Sold</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#111115]">Sort Order</label>
                <input
                  type="number"
                  value={editing.sortOrder}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, sortOrder: Number(e.target.value) } : null
                    )
                  }
                  className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-2 text-[14px] outline-none focus:border-[#111115]"
                />
              </div>
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-[13px] font-medium text-[#111115]">
            <input
              type="checkbox"
              checked={editing.featured}
              onChange={(e) =>
                setEditing((prev) => (prev ? { ...prev, featured: e.target.checked } : null))
              }
              className="h-4 w-4 accent-[#111115]"
            />
            <span>Feature on Homepage</span>
          </label>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-[12px] font-medium text-[#111115]">
                Preview Image URL *
              </label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="text"
                  required
                  value={editing.previewImage}
                  onChange={(e) =>
                    setEditing((prev) => (prev ? { ...prev, previewImage: e.target.value } : null))
                  }
                  placeholder="https://... or /src/assets/images/..."
                  className="min-w-0 flex-1 rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#111115]"
                />
                <InlineMediaUploadButton
                  kind="design_preview"
                  label="Upload Image"
                  onUploaded={(url) =>
                    setEditing((prev) => (prev ? { ...prev, previewImage: url } : null))
                  }
                  onError={(msg) => setNotice({ type: 'error', message: msg })}
                />
              </div>
              {editing.previewImage && (
                <img
                  src={resolveAssetUrl(editing.previewImage)}
                  alt="Edition preview"
                  className="mt-2 h-14 w-24 rounded-lg border border-[#111115]/[0.08] bg-[#F4F4F6] object-cover"
                />
              )}
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#111115]">
                Demo Video URL (optional)
              </label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="text"
                  value={editing.demoVideoUrl ?? ''}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, demoVideoUrl: e.target.value || null } : null
                    )
                  }
                  placeholder="Optional MP4 / WEBM URL"
                  className="min-w-0 flex-1 rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#111115]"
                />
                <InlineMediaUploadButton
                  kind="video"
                  accept="video/mp4,video/webm"
                  label="Upload Video"
                  onUploaded={(url) =>
                    setEditing((prev) => (prev ? { ...prev, demoVideoUrl: url } : null))
                  }
                  onError={(msg) => setNotice({ type: 'error', message: msg })}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#111115]">Short Description *</label>
            <input
              type="text"
              required
              value={editing.shortDescription}
              onChange={(e) =>
                setEditing((prev) => (prev ? { ...prev, shortDescription: e.target.value } : null))
              }
              className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#111115]">Full Description *</label>
            <textarea
              rows={3}
              required
              value={editing.fullDescription}
              onChange={(e) =>
                setEditing((prev) => (prev ? { ...prev, fullDescription: e.target.value } : null))
              }
              className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-[12px] font-medium text-[#111115]">
                Deliverables (one per line)
              </label>
              <textarea
                rows={4}
                value={deliverablesText}
                onChange={(e) => setDeliverablesText(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 text-[13px] outline-none focus:border-[#111115]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#111115]">
                Interactive Sandbox HTML (optional)
              </label>
              <textarea
                rows={4}
                value={editing.previewHtml}
                onChange={(e) =>
                  setEditing((prev) => (prev ? { ...prev, previewHtml: e.target.value } : null))
                }
                placeholder="Complete HTML document for live sandbox preview"
                className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 font-mono text-[12px] outline-none focus:border-[#111115]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#111115]">
              Architecture &amp; Technical Notes (optional)
            </label>
            <textarea
              rows={2}
              value={editing.architectureNotes}
              onChange={(e) =>
                setEditing((prev) => (prev ? { ...prev, architectureNotes: e.target.value } : null))
              }
              placeholder="System stack, typography pairing, interactive details, performance notes…"
              className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 text-[13px] outline-none focus:border-[#111115]"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="optical-glass-button min-h-[42px] rounded-xl px-4 py-2 text-[13px] font-medium text-[#111115]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#111115] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#27272F] disabled:opacity-60"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{saving ? 'Saving…' : 'Save Edition'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Search, Category & Status Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717D]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search editions by name or slug…"
            className="w-full rounded-xl border border-[#111115]/[0.12] bg-white py-2.5 pl-10 pr-4 text-[13px] outline-none focus:border-[#111115]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter by destination page"
            className="optical-glass-surface inline-flex w-fit items-center gap-1 rounded-xl p-1"
          >
            {(['All', ...LIMITED_PROJECT_CATEGORIES] as const).map((catTab) => (
              <button
                key={catTab}
                type="button"
                onClick={() => setCategoryFilter(catTab)}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-[12px] font-medium whitespace-nowrap ${
                  categoryFilter === catTab
                    ? 'bg-[#111115] text-white'
                    : 'text-[#52525E] hover:text-[#111115]'
                }`}
              >
                {catTab}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Filter by availability"
            className="optical-glass-surface inline-flex w-fit items-center gap-1 rounded-xl p-1"
          >
            {(['All', 'Available', 'Sold'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`min-h-[34px] rounded-lg px-3 py-1 text-[12px] font-medium whitespace-nowrap ${
                  statusFilter === tab
                    ? 'bg-[#111115] text-white'
                    : 'text-[#52525E] hover:text-[#111115]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length > 0 && (
        <div className="optical-glass-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-[12px]">
          <div className="flex items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#111115]">
              <input
                type="checkbox"
                checked={selectedIds.length > 0 && selectedIds.length === filtered.length}
                onChange={(e) =>
                  setSelectedIds(e.target.checked ? filtered.map((d) => d.id) : [])
                }
                className="h-4 w-4 accent-[#111115]"
              />
              <span>
                {selectedIds.length > 0
                  ? `${selectedIds.length} selected`
                  : `Select all (${filtered.length})`}
              </span>
            </label>
          </div>

          {selectedIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={bulkBusy}
                onClick={() => void handleBulkStatus('Sold')}
                className="optical-glass-button inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 font-medium text-[#111115] disabled:opacity-50"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mark Selected Sold</span>
              </button>
              <button
                type="button"
                disabled={bulkBusy}
                onClick={() => void handleBulkStatus('Available')}
                className="optical-glass-button inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 font-medium text-[#111115] disabled:opacity-50"
              >
                <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Set Selected Available</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="px-2 py-1 font-medium text-[#52525E] hover:text-[#111115]"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          <div className="skeleton-shimmer h-20 w-full rounded-2xl" />
          <div className="skeleton-shimmer h-20 w-full rounded-2xl" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="optical-glass-surface rounded-2xl p-10 text-center text-[14px] text-[#52525E]">
          No Limited editions match your filter. Add a new edition or seed initial editions in Supabase.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const isSelected = selectedIds.includes(item.id);
            return (
              <div
                key={item.id}
                className={`optical-glass-surface flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between ${
                  isSelected ? 'ring-1 ring-[#111115]/35' : ''
                }`}
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelectId(item.id)}
                    aria-label={`Select ${item.name}`}
                    className="h-4 w-4 shrink-0 accent-[#111115]"
                  />
                  <img
                    src={resolveAssetUrl(item.previewImage)}
                    alt={item.name}
                    className="h-16 w-24 shrink-0 rounded-xl border border-[#111115]/[0.08] bg-[#F4F4F6] object-cover"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#71717D]">
                      <span className="font-mono">No. {item.editionNumber}</span>
                      <span>·</span>
                      <span className="font-medium text-[#111115]">
                        {normalizeLimitedCategory(item.category)}
                      </span>
                      <span>·</span>
                      <span className={item.status === 'Sold' ? 'text-[#71717D]' : 'font-medium text-[#111115]'}>
                        {item.status}
                      </span>
                      {item.featured && (
                        <>
                          <span>·</span>
                          <span className="font-medium text-[#111115]">Featured</span>
                        </>
                      )}
                    </div>
                    <p className="truncate font-display text-[17px] font-semibold text-[#111115]">
                      {item.name}
                    </p>
                    <p className="font-mono text-[13px] text-[#454552]">{formatPrice(item.price)}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(item)}
                    className="optical-glass-button inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-medium text-[#111115]"
                  >
                    {item.status === 'Available' ? (
                      <>
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Mark Sold</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Set Available</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => openDuplicate(item)}
                    className="optical-glass-button inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-medium text-[#111115]"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Duplicate</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="optical-glass-button inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-medium text-[#111115]"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    aria-label={`Delete ${item.name}`}
                    className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-[#111115]/[0.1] text-[#52525E] hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.name ?? 'edition'}?`}
        description="This permanently deletes the edition from the Limited catalog. Any linked historical request logs will preserve the edition name as text."
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
