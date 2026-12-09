import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Link2,
  Plus,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import {
  deleteSelectedWorkAdmin,
  fetchAllSelectedWorksAdmin,
  upsertSelectedWork,
  type UpsertSelectedWorkInput,
} from '../../lib/adminApi';
import { isSafeExternalUrl, resolveAssetUrl } from '../../lib/assets';
import { Link } from '../../lib/router';
import {
  getProjectCategoryLabel,
  isAllowedProjectCategory,
  normalizeProjectCategory,
  PROJECT_CATEGORIES,
  PROJECT_CATEGORY_LABELS,
  type ProjectCategory,
  type SelectedWork,
} from '../../types/studio';
import { AdminNoticeBanner, ConfirmDialog, InlineMediaUploadButton } from './AdminShared';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const SECTION_META: Record<
  ProjectCategory,
  {
    title: string;
    subtitle: string;
    addButtonLabel: string;
    publicRoute: string;
    publicRouteLabel: string;
    emptyMessage: string;
    titlePlaceholder: string;
    urlPlaceholder: string;
  }
> = {
  'PROFILE LINK': {
    title: 'Profile Link Projects',
    subtitle:
      'Independent portfolio management for Link-in-Bio pages and digital profile websites published on Selected Works.',
    addButtonLabel: 'Add Profile Link Project',
    publicRoute: '/selected-works',
    publicRouteLabel: 'View Selected Works',
    emptyMessage: 'No Profile Link projects uploaded yet. Create one to showcase client profile websites.',
    titlePlaceholder: 'e.g. Atelier Noura Profile',
    urlPlaceholder: 'https://client-profile.com',
  },
  'UNIQO DINING': {
    title: 'UNIQO Dining Projects',
    subtitle:
      'Independent upload and portfolio management for restaurant & café QR code digital menu websites on /dining.',
    addButtonLabel: 'Add UNIQO Dining Project',
    publicRoute: '/dining',
    publicRouteLabel: 'View UNIQO Dining',
    emptyMessage:
      'No UNIQO Dining projects uploaded yet. Upload a venue QR menu project to showcase it live on /dining.',
    titlePlaceholder: 'e.g. Maison Saffron QR Menu',
    urlPlaceholder: 'https://menu.venue-domain.com',
  },
};

interface SelectedWorksPanelProps {
  activeCategory: ProjectCategory;
  onSwitchCategory: (nextCategory: ProjectCategory) => void;
}

export const SelectedWorksPanel: React.FC<SelectedWorksPanelProps> = ({
  activeCategory,
  onSwitchCategory,
}) => {
  const [works, setWorks] = useState<SelectedWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<UpsertSelectedWorkInput | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SelectedWork | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const sectionMeta = SECTION_META[activeCategory];

  const loadWorks = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAllSelectedWorksAdmin();
      setWorks(list);
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to load projects.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWorks();
  }, [loadWorks]);

  // Reset active editor if user switches between Profile Link and UNIQO Dining sections
  useEffect(() => {
    setEditing(null);
    setNotice(null);
  }, [activeCategory]);

  const legacyCount = useMemo(
    () => works.filter((w) => !isAllowedProjectCategory(w.category)).length,
    [works]
  );

  // Automatic strict grouping and sortOrder sorting by category
  const groupedWorks = useMemo(() => {
    const profileLink: SelectedWork[] = [];
    const uniqoDining: SelectedWork[] = [];

    for (const item of works) {
      if (normalizeProjectCategory(item.category) === 'UNIQO DINING') {
        uniqoDining.push(item);
      } else {
        profileLink.push(item);
      }
    }

    const bySortOrder = (a: SelectedWork, b: SelectedWork) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return (b.createdAt ?? '').localeCompare(a.createdAt ?? '');
    };

    profileLink.sort(bySortOrder);
    uniqoDining.sort(bySortOrder);

    return {
      'PROFILE LINK': profileLink,
      'UNIQO DINING': uniqoDining,
    } satisfies Record<ProjectCategory, SelectedWork[]>;
  }, [works]);

  const categoryWorks = groupedWorks[activeCategory];
  const publishedCount = useMemo(
    () => categoryWorks.filter((w) => w.published).length,
    [categoryWorks]
  );
  const draftCount = categoryWorks.length - publishedCount;

  const openCreate = () => {
    const nextSortOrder =
      categoryWorks.reduce((max, item) => Math.max(max, item.sortOrder), 0) + 1;

    setEditing({
      slug: '',
      title: '',
      category: activeCategory,
      shortDescription: '',
      websiteUrl: '',
      previewImageUrl: '',
      videoUrl: null,
      sortOrder: nextSortOrder,
      published: true,
    });
    setNotice(null);
  };

  const openEdit = (w: SelectedWork) => {
    setEditing({
      id: w.id,
      slug: w.slug,
      title: w.title,
      category: normalizeProjectCategory(w.category),
      shortDescription: w.shortDescription,
      websiteUrl: w.websiteUrl,
      previewImageUrl: w.previewImageUrl,
      videoUrl: w.videoUrl,
      sortOrder: w.sortOrder,
      published: w.published,
    });
    setNotice(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (
      !editing.title.trim() ||
      !editing.slug.trim() ||
      !editing.websiteUrl.trim() ||
      !editing.previewImageUrl.trim()
    ) {
      setNotice({
        type: 'error',
        message: 'Title, slug, live website URL, and preview image are required.',
      });
      return;
    }

    const targetCategory = normalizeProjectCategory(editing.category);

    setSaving(true);
    setNotice(null);
    try {
      await upsertSelectedWork({
        ...editing,
        category: targetCategory,
      });
      setEditing(null);
      await loadWorks();
      if (targetCategory !== activeCategory) {
        onSwitchCategory(targetCategory);
      }
      setNotice({
        type: 'success',
        message: `Project saved under ${PROJECT_CATEGORY_LABELS[targetCategory]}.`,
      });
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save project.',
      });
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (work: SelectedWork) => {
    try {
      await upsertSelectedWork({
        ...work,
        category: normalizeProjectCategory(work.category),
        published: !work.published,
      });
      await loadWorks();
      setNotice({
        type: 'success',
        message: `${work.title} ${work.published ? 'moved to draft' : 'published live'}.`,
      });
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to update visibility.',
      });
    }
  };

  const moveOrder = async (work: SelectedWork, delta: number) => {
    try {
      await upsertSelectedWork({
        ...work,
        category: normalizeProjectCategory(work.category),
        sortOrder: work.sortOrder + delta,
      });
      await loadWorks();
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to reorder project.',
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteSelectedWorkAdmin(deleteTarget.id);
      setDeleteTarget(null);
      await loadWorks();
      setNotice({ type: 'success', message: 'Project permanently deleted.' });
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to delete project.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const ActiveIcon = activeCategory === 'UNIQO DINING' ? Utensils : Link2;

  return (
    <div className="space-y-6">
      {/* Independent Section Header */}
      <div className="flex flex-col gap-4 border-b border-[#111115]/[0.07] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 text-[12px] font-medium text-[#52525E]">
            <ActiveIcon className="h-3.5 w-3.5 text-[#111115]" aria-hidden="true" />
            <span>{PROJECT_CATEGORY_LABELS[activeCategory]} Section</span>
          </div>
          <h2 className="mt-1 font-display text-[22px] font-semibold tracking-[-0.02em] text-[#111115]">
            {sectionMeta.title}
          </h2>
          <p className="mt-1 max-w-[60ch] text-[14px] text-[#52525E]">{sectionMeta.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to={sectionMeta.publicRoute}
            className="optical-glass-button inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium text-[#111115] whitespace-nowrap"
          >
            <span>{sectionMeta.publicRouteLabel}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#111115] px-5 py-2.5 text-[13px] font-medium text-white whitespace-nowrap transition-colors hover:bg-[#27272F]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{sectionMeta.addButtonLabel}</span>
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

      {legacyCount > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">
          {legacyCount} existing project{legacyCount > 1 ? 's use' : ' uses'} a legacy category name. Editing and saving updates them to Profile Link or UNIQO Dining.
        </div>
      )}

      {/* Independent Category Switcher + Section Stats */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Project category sections"
          className="optical-glass-surface inline-flex w-fit items-center gap-1 rounded-xl p-1"
        >
          {PROJECT_CATEGORIES.map((cat) => {
            const selected = activeCategory === cat;
            const count = groupedWorks[cat].length;
            const CatIcon = cat === 'UNIQO DINING' ? Utensils : Link2;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onSwitchCategory(cat)}
                className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-3.5 py-1.5 text-[12px] font-medium whitespace-nowrap transition-colors ${
                  selected
                    ? 'bg-[#111115] text-white'
                    : 'text-[#52525E] hover:bg-[#F4F4F6] hover:text-[#111115]'
                }`}
              >
                <CatIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{PROJECT_CATEGORY_LABELS[cat]}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    selected ? 'text-white/75' : 'text-[#71717D]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#52525E] tabular-nums">
          <span>
            <strong className="font-semibold text-[#111115]">{categoryWorks.length}</strong> total
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="font-semibold text-[#111115]">{publishedCount}</strong> published
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="font-semibold text-[#111115]">{draftCount}</strong> draft
          </span>
        </div>
      </div>

      {/* Upload & Edit Project Form */}
      {editing && (
        <form onSubmit={handleSave} className="optical-glass-surface space-y-5 rounded-2xl p-6">
          <div className="flex items-center justify-between border-b border-[#111115]/[0.07] pb-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#71717D]">
                {PROJECT_CATEGORY_LABELS[normalizeProjectCategory(editing.category)]}
              </p>
              <h3 className="mt-0.5 font-display text-[18px] font-semibold text-[#111115]">
                {editing.id ? `Edit ${editing.title}` : `New ${PROJECT_CATEGORY_LABELS[activeCategory]} Project`}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="optical-glass-button inline-flex min-h-[34px] items-center gap-1 rounded-lg px-3 py-1 text-[12px] font-medium text-[#52525E] hover:text-[#111115]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cancel</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="block text-[12px] font-medium text-[#111115]">Project Name *</label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => {
                  const val = e.target.value;
                  setEditing((prev) =>
                    prev
                      ? { ...prev, title: val, slug: prev.id ? prev.slug : slugify(val) }
                      : null
                  );
                }}
                placeholder={sectionMeta.titlePlaceholder}
                className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 text-[14px] outline-none focus:border-[#111115]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#111115]">Slug *</label>
              <input
                type="text"
                required
                value={editing.slug}
                onChange={(e) =>
                  setEditing((prev) => (prev ? { ...prev, slug: slugify(e.target.value) } : null))
                }
                placeholder="auto-generated-slug"
                className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 font-mono text-[13px] outline-none focus:border-[#111115]"
              />
            </div>

            <div>
              <label
                htmlFor="project-category-select"
                className="block text-[12px] font-medium text-[#111115]"
              >
                Project Category *
              </label>
              <select
                id="project-category-select"
                required
                value={normalizeProjectCategory(editing.category)}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev ? { ...prev, category: e.target.value as ProjectCategory } : null
                  )
                }
                className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 text-[14px] font-medium outline-none focus:border-[#111115]"
              >
                {PROJECT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {PROJECT_CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-[#71717D]">
                Projects are automatically sorted into their matching section (Profile Link or UNIQO Dining).
              </p>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#111115]">
                Live Website URL *
              </label>
              <input
                type="url"
                required
                value={editing.websiteUrl}
                onChange={(e) =>
                  setEditing((prev) => (prev ? { ...prev, websiteUrl: e.target.value } : null))
                }
                placeholder={sectionMeta.urlPlaceholder}
                className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 text-[14px] outline-none focus:border-[#111115]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#111115]">
                Preview Image *
              </label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="text"
                  required
                  value={editing.previewImageUrl}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, previewImageUrl: e.target.value } : null
                    )
                  }
                  placeholder="Upload image or paste URL"
                  className="min-w-0 flex-1 rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#111115]"
                />
                <InlineMediaUploadButton
                  kind="project_media"
                  label="Upload Image"
                  onUploaded={(url) =>
                    setEditing((prev) => (prev ? { ...prev, previewImageUrl: url } : null))
                  }
                  onError={(msg) => setNotice({ type: 'error', message: msg })}
                />
              </div>
              {editing.previewImageUrl && (
                <div className="mt-2.5 flex items-center gap-3">
                  <img
                    src={resolveAssetUrl(editing.previewImageUrl)}
                    alt="Project preview"
                    className="h-14 w-24 rounded-lg border border-[#111115]/[0.08] bg-[#F4F4F6] object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditing((prev) => (prev ? { ...prev, previewImageUrl: '' } : null))
                    }
                    className="text-[11px] font-medium text-[#71717D] hover:text-red-700"
                  >
                    Clear image
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#111115]">
                Demo Video (optional)
              </label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="text"
                  value={editing.videoUrl ?? ''}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, videoUrl: e.target.value || null } : null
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
                    setEditing((prev) => (prev ? { ...prev, videoUrl: url } : null))
                  }
                  onError={(msg) => setNotice({ type: 'error', message: msg })}
                />
              </div>
              {editing.videoUrl && (
                <div className="mt-2 flex items-center gap-2 text-[11px] text-[#52525E]">
                  <Film className="h-3.5 w-3.5 text-[#111115]" aria-hidden="true" />
                  <span className="truncate">Video attached</span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing((prev) => (prev ? { ...prev, videoUrl: null } : null))
                    }
                    className="font-medium text-[#71717D] hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#111115]">
              Short Description *
            </label>
            <textarea
              rows={2}
              required
              value={editing.shortDescription}
              onChange={(e) =>
                setEditing((prev) =>
                  prev ? { ...prev, shortDescription: e.target.value } : null
                )
              }
              placeholder="Concise summary shown on the showcase card…"
              className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#111115]/[0.07] pt-4">
            <div className="flex flex-wrap items-center gap-5">
              <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium text-[#111115]">
                <input
                  type="checkbox"
                  checked={editing.published}
                  onChange={(e) =>
                    setEditing((prev) => (prev ? { ...prev, published: e.target.checked } : null))
                  }
                  className="h-4 w-4 accent-[#111115]"
                />
                <span>Published publicly</span>
              </label>

              <div className="flex items-center gap-2">
                <label htmlFor="project-sort-order" className="text-[12px] text-[#52525E]">
                  Display Order
                </label>
                <input
                  id="project-sort-order"
                  type="number"
                  value={editing.sortOrder}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, sortOrder: Number(e.target.value) } : null
                    )
                  }
                  className="w-20 rounded-lg border border-[#111115]/[0.12] bg-white px-2.5 py-1 text-[13px]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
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
                <span>{saving ? 'Saving…' : 'Save Project'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Project List */}
      {loading ? (
        <div className="space-y-3">
          <div className="skeleton-shimmer h-24 w-full rounded-2xl" />
          <div className="skeleton-shimmer h-24 w-full rounded-2xl" />
        </div>
      ) : categoryWorks.length === 0 ? (
        <div className="optical-glass-surface rounded-2xl p-10 text-center">
          <p className="font-display text-[17px] font-semibold text-[#111115]">
            No {PROJECT_CATEGORY_LABELS[activeCategory]} projects yet
          </p>
          <p className="mx-auto mt-1.5 max-w-[46ch] text-[14px] text-[#52525E]">
            {sectionMeta.emptyMessage}
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#111115] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#27272F]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{sectionMeta.addButtonLabel}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {categoryWorks.map((work) => {
            const safeUrl = isSafeExternalUrl(work.websiteUrl) ? work.websiteUrl : null;
            return (
              <div
                key={work.id}
                className="optical-glass-surface flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-[#111115]/[0.08] bg-[#F4F4F6]">
                    {work.previewImageUrl ? (
                      <img
                        src={resolveAssetUrl(work.previewImageUrl)}
                        alt={work.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[11px] text-[#71717D]">
                        No Image
                      </div>
                    )}
                    {work.videoUrl && (
                      <span
                        title="Includes demo video"
                        className="absolute right-1.5 bottom-1.5 inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#111115]/85 text-white"
                      >
                        <Film className="h-3 w-3" aria-hidden="true" />
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#71717D]">
                      <span className="font-mono">Order {work.sortOrder}</span>
                      <span>·</span>
                      <span className="font-medium text-[#111115]">
                        {getProjectCategoryLabel(work.category)}
                      </span>
                      <span>·</span>
                      <span
                        className={
                          work.published ? 'font-medium text-[#111115]' : 'text-[#71717D]'
                        }
                      >
                        {work.published ? 'Published' : 'Draft'}
                      </span>
                    </div>

                    <p className="mt-0.5 truncate font-display text-[17px] font-semibold text-[#111115]">
                      {work.title}
                    </p>

                    <div className="mt-0.5 flex items-center gap-2 text-[12px] text-[#52525E]">
                      {safeUrl ? (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-w-0 items-center gap-1 truncate hover:text-[#111115] hover:underline"
                        >
                          <span className="truncate">{work.websiteUrl}</span>
                          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="truncate">{work.websiteUrl}</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveOrder(work, -1)}
                    aria-label={`Move ${work.title} up`}
                    className="optical-glass-button inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl text-[#52525E] hover:text-[#111115]"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveOrder(work, 1)}
                    aria-label={`Move ${work.title} down`}
                    className="optical-glass-button inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl text-[#52525E] hover:text-[#111115]"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => togglePublish(work)}
                    className="optical-glass-button inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-medium text-[#111115]"
                  >
                    {work.published ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Unpublish</span>
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Publish</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEdit(work)}
                    className="optical-glass-button inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-medium text-[#111115]"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(work)}
                    aria-label={`Delete ${work.title}`}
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
        title={`Delete ${deleteTarget?.title ?? 'project'}?`}
        description="This permanently removes the project from the studio portfolio."
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
