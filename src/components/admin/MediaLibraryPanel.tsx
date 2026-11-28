import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Trash2, Upload } from 'lucide-react';
import { deleteStudioMedia, fetchMediaAssetsAdmin, uploadStudioMedia } from '../../lib/adminApi';
import type { MediaAsset, MediaAssetKind } from '../../types/studio';
import { AdminNoticeBanner, ConfirmDialog } from './AdminShared';

const ASSET_KINDS: { value: MediaAssetKind; label: string }[] = [
  { value: 'general', label: 'General' },
  { value: 'logo', label: 'Logo' },
  { value: 'favicon', label: 'Favicon' },
  { value: 'banner', label: 'Banner' },
  { value: 'design_preview', label: 'Design Preview' },
  { value: 'project_media', label: 'Project Media' },
  { value: 'video', label: 'Video' },
];

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const MediaLibraryPanel: React.FC = () => {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterKind, setFilterKind] = useState<'all' | MediaAssetKind>('all');
  const [uploadKind, setUploadKind] = useState<MediaAssetKind>('general');
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadAssets = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchMediaAssetsAdmin();
      setAssets(list);
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to load media assets.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAssets();
  }, [loadAssets]);

  const filtered = useMemo(() => {
    if (filterKind === 'all') return assets;
    return assets.filter((a) => a.assetKind === filterKind);
  }, [assets, filterKind]);

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    setUploading(true);
    setNotice(null);
    try {
      for (const file of files) {
        await uploadStudioMedia(file, uploadKind);
      }
      await loadAssets();
      setNotice({
        type: 'success',
        message: `Uploaded ${files.length} file${files.length > 1 ? 's' : ''} to Supabase Storage.`,
      });
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Media upload failed.',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleCopy = async (asset: MediaAsset) => {
    try {
      await navigator.clipboard.writeText(asset.publicUrl);
      setCopiedId(asset.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setNotice({ type: 'error', message: 'Clipboard copy failed.' });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteStudioMedia(deleteTarget);
      setDeleteTarget(null);
      await loadAssets();
      setNotice({ type: 'success', message: 'Media file permanently removed from storage.' });
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to delete media file.',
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
            Media Library
          </h2>
          <p className="mt-1 text-[14px] text-[#52525E]">
            Centralized Supabase Storage assets for logos, favicons, banners, editions, and project previews.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Upload asset category"
            value={uploadKind}
            onChange={(e) => setUploadKind(e.target.value as MediaAssetKind)}
            className="min-h-[42px] rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-2 text-[13px] outline-none focus:border-[#6D28D9]"
          >
            {ASSET_KINDS.map((k) => (
              <option key={k.value} value={k.value}>
                {k.label}
              </option>
            ))}
          </select>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp,video/mp4,video/webm"
            onChange={handleUploadFiles}
            className="sr-only"
          />

          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#6D28D9] px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#5B21B6] disabled:opacity-60"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{uploading ? 'Uploading…' : 'Upload Media'}</span>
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

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setFilterKind('all')}
          className={`min-h-[34px] rounded-xl px-3 py-1 text-[12px] font-medium ${
            filterKind === 'all'
              ? 'bg-[#6D28D9] text-white'
              : 'optical-glass-button text-[#52525E]'
          }`}
        >
          All ({assets.length})
        </button>
        {ASSET_KINDS.map((k) => (
          <button
            key={k.value}
            type="button"
            onClick={() => setFilterKind(k.value)}
            className={`min-h-[34px] rounded-xl px-3 py-1 text-[12px] font-medium ${
              filterKind === k.value
                ? 'bg-[#6D28D9] text-white'
                : 'optical-glass-button text-[#52525E]'
            }`}
          >
            {k.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="skeleton-shimmer h-56 rounded-2xl" />
          <div className="skeleton-shimmer h-56 rounded-2xl" />
          <div className="skeleton-shimmer h-56 rounded-2xl" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="optical-glass-surface rounded-2xl p-10 text-center text-[14px] text-[#52525E]">
          No media files uploaded in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((asset) => {
            const isVideo = asset.mimeType.startsWith('video/');
            return (
              <article key={asset.id} className="optical-glass-surface flex flex-col justify-between rounded-2xl p-4">
                <div>
                  <div className="overflow-hidden rounded-xl border border-[#111115]/[0.07] bg-[#F5F3FF] aspect-[16/10]">
                    {isVideo ? (
                      <video
                        src={asset.publicUrl}
                        controls
                        preload="metadata"
                        className="h-full w-full bg-[#111115] object-contain"
                      />
                    ) : (
                      <img
                        src={asset.publicUrl}
                        alt={asset.fileName}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[12px] text-[#71717D]">
                    <span>{asset.assetKind}</span>
                    <span className="font-mono tabular-nums">{formatSize(asset.sizeBytes)}</span>
                  </div>
                  <p className="mt-1 truncate text-[14px] font-medium text-[#111115]">
                    {asset.fileName}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#111115]/[0.06] pt-3">
                  <button
                    type="button"
                    onClick={() => handleCopy(asset)}
                    className="optical-glass-button inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-medium text-[#111115]"
                  >
                    {copiedId === asset.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#6D28D9]" aria-hidden="true" />
                        <span>Copied URL</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(asset)}
                    aria-label={`Delete ${asset.fileName}`}
                    className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-xl border border-[#111115]/[0.1] text-[#52525E] hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.fileName ?? 'file'}?`}
        description="This permanently removes the file from Supabase Storage. Any page or design still referencing this URL will no longer load it."
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
