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
  Plus,
  Trash2,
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
import { isDiningCategory, type SelectedWork } from '../../types/studio';
import { AdminNoticeBanner, ConfirmDialog, InlineMediaUploadButton } from './AdminShared';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const EMPTY_WORK: UpsertSelectedWorkInput = {
  slug: '',
  title: '',
  category: 'Client Work',
  shortDescription: '',
  websiteUrl: '',
  previewImageUrl: '',
  videoUrl: null,
  sortOrder: 0,
  published: true,
};

export const SelectedWorksPanel: React.FC = () => {
  const [works, setWorks] = useState<SelectedWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<UpsertSelectedWorkInput | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SelectedWork | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadWorks = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAllSelectedWorksAdmin();
      setWorks(list);
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to load selected works.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWorks();
  }, [loadWorks]);

  // Keep UNIQO Dining projects separated (they belong strictly under Limited Editions -> UNIQO Dining)
  const visibleWorks = useMemo(
    () => works.filter((w) => !isDiningCategory(w.category)),
    [works]
  );

  const openCreate = () => {
    setEditing({
      ...EMPTY_WORK,
      sortOrder: visibleWorks.reduce((max, item) => Math.max(max, item.sortOrder), 0) + 1,
    });
    setNotice(null);
  };

  const openEdit = (w: SelectedWork) => {
    setEditing({
      id: w.id,
      slug: w.slug,
      title: w.title,
      category: w.category,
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

    setSaving(true);
    setNotice(null);
    try {
      await upsertSelectedWork(editing);
      setEditing(null);
      await loadWorks();
      setNotice({ type: 'success', message: 'Client project saved.' });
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
        published: !work.published,
      });
      await loadWorks();
      setNotice({
        type: 'success',
        message: `${work.title} ${work.published ? 'unpublished' : 'published'}.`,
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
      setNotice({ type: 'success', message: 'Client project removed.' });
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to delete project.',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#111115]/[0.07] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#111115]">
            Selected Works
          </h2>
          <p className="mt-1 text-[14px] text-[#52525E]">
            Publish and arrange approved client Link-in-Bio &amp; digital profile sites for the Selected Works archive.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/selected-works"
            className="optical-glass-button inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium text-[#111115] whitespace-nowrap"
          >
            <span>View Selected Works</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#111115] px-5 py-2.5 text-[13px] font-medium text-white whitespace-nowrap transition-colors hover:bg-[#27272F]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Client Project</span>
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

      {editing && (
        <form onSubmit={handleSave} className="optical-glass-surface space-y-5 rounded-2xl p-6">
          <div className="flex items-center justify-between border-b border-[#111115]/[0.07] pb-4">
            <h3 className="font-display text-[18px] font-semibold text-[#111115]">
              {editing.id ? `Edit ${editing.title}` : 'New Client Project'}
            </h3>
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
              <label className="block text-[12px] font-medium text-[#111115]">Website Name *</label>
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
                className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 font-mono text-[13px] outline-none focus:border-[#111115]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#111115]">Label / Type *</label>
              <input
                type="text"
                required
                value={editing.category}
                onChange={(e) =>
                  setEditing((prev) => (prev ? { ...prev, category: e.target.value } : null))
                }
                placeholder="e.g. Client Work"
                className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 text-[14px] outline-none focus:border-[#111115]"
              />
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
                placeholder="https://client-website.com"
                className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 text-[14px] outline-none focus:border-[#111115]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#111115]">
                Preview Image URL *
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
                <img
                  src={resolveAssetUrl(editing.previewImageUrl)}
                  alt="Project preview"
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
                  value={editing.videoUrl ?? ''}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, videoUrl: e.target.value || null } : null
                    )
                  }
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
              className="mt-1 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2 text-[14px] outline-none focus:border-[#111115]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#111115]/[0.07] pt-4">
            <div className="flex items-center gap-5">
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
                <label className="text-[12px] text-[#52525E]">Order</label>
                <input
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

            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#111115] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#27272F] disabled:opacity-60"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{saving ? 'Saving…' : 'Save Project'}</span>
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="space-y-3">
          <div className="skeleton-shimmer h-20 w-full rounded-2xl" />
          <div className="skeleton-shimmer h-20 w-full rounded-2xl" />
        </div>
      ) : visibleWorks.length === 0 ? (
        <div className="optical-glass-surface rounded-2xl p-10 text-center text-[14px] text-[#52525E]">
          No client projects published yet. Click &quot;Add Client Project&quot; to publish one.
        </div>
      ) : (
        <div className="space-y-3">
          {visibleWorks.map((work) => {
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
                      <span className="font-medium text-[#111115]">{work.category}</span>
                      <span>·</span>
                      <span
                        className={
                          work.published ? 'font-medium text-[#111115]' : 'text-[#71717D]'
                        }
                      >
                        {work.published ? 'Published' : 'Draft'}
                      </span>
                    </div>
                    <p className="truncate font-display text-[17px] font-semibold text-[#111115]">
                      {work.title}
                    </p>
                    {safeUrl ? (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 truncate text-[12px] text-[#52525E] hover:text-[#111115] hover:underline"
                      >
                        <span className="truncate">{work.websiteUrl}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      <p className="truncate text-[12px] text-[#52525E]">{work.websiteUrl}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveOrder(work, -1)}
                    aria-label="Move up"
                    className="optical-glass-button inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl text-[#52525E]"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveOrder(work, 1)}
                    aria-label="Move down"
                    className="optical-glass-button inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl text-[#52525E]"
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
        description="This permanently removes the project from Selected Works."
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
