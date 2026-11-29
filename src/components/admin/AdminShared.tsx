import React, { useRef, useState } from 'react';
import { AlertTriangle, Upload, X } from 'lucide-react';
import { uploadStudioMedia } from '../../lib/adminApi';
import type { MediaAssetKind } from '../../types/studio';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Delete',
  busy = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#111115]/35 p-4 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#111115]/[0.1] bg-white p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-700">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 id="confirm-dialog-title" className="font-display text-[18px] font-semibold text-[#111115]">
              {title}
            </h3>
            <p className="mt-1.5 text-[14px] leading-relaxed text-[#52525E]">{description}</p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="optical-glass-button min-h-[40px] rounded-xl px-4 py-2 text-[13px] font-medium text-[#111115]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="min-h-[40px] rounded-xl bg-red-600 px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-60"
          >
            {busy ? 'Processing…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

interface InlineMediaUploadButtonProps {
  kind: MediaAssetKind;
  accept?: string;
  label?: string;
  onUploaded: (publicUrl: string) => void;
  onError: (msg: string) => void;
}

export const InlineMediaUploadButton: React.FC<InlineMediaUploadButtonProps> = ({
  kind,
  accept = 'image/png,image/jpeg,image/webp',
  label = 'Upload File',
  onUploaded,
  onError,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    try {
      const asset = await uploadStudioMedia(file, kind);
      onUploaded(asset.publicUrl);
    } catch (err: unknown) {
      onError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFile}
        className="sr-only"
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="optical-glass-button inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-[12px] font-medium text-[#111115] hover:text-[#52525E] disabled:opacity-60"
      >
        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{uploading ? 'Uploading…' : label}</span>
      </button>
    </>
  );
};

export const AdminNoticeBanner: React.FC<{
  type: 'success' | 'error';
  message: string;
  onDismiss: () => void;
}> = ({ type, message, onDismiss }) => (
  <div
    role={type === 'error' ? 'alert' : 'status'}
    className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-[13px] ${
      type === 'error'
        ? 'border-red-200 bg-red-50 text-red-800'
        : 'border-[#111115]/20 bg-[#F4F4F6] text-[#111115]'
    }`}
  >
    <span>{message}</span>
    <button
      type="button"
      onClick={onDismiss}
      aria-label="Dismiss message"
      className="rounded-lg p-1 hover:bg-black/5"
    >
      <X className="h-4 w-4" />
    </button>
  </div>
);
