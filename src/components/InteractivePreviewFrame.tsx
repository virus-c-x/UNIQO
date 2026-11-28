import React, { memo, useEffect, useState } from 'react';
import { Expand, Monitor, Smartphone, Tablet, X } from 'lucide-react';
import { getWebpVariant, resolveAssetUrl } from '../lib/assets';
import type { DesignEdition } from '../types/studio';

interface InteractivePreviewFrameProps {
  design: DesignEdition;
}

type ViewMode = 'interactive' | 'studio' | 'video';
type ViewportSize = 'desktop' | 'tablet' | 'mobile';

export const InteractivePreviewFrame: React.FC<InteractivePreviewFrameProps> = memo(({ design }) => {
  const hasInteractiveHtml = Boolean(design.previewHtml && design.previewHtml.trim().length > 0);
  const [viewMode, setViewMode] = useState<ViewMode>(hasInteractiveHtml ? 'interactive' : 'studio');
  const [viewport, setViewport] = useState<ViewportSize>('desktop');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const resolvedPreviewImg = resolveAssetUrl(design.previewImage);
  const webpSrc = getWebpVariant(design.previewImage);
  const resolvedVideoUrl = design.demoVideoUrl ? resolveAssetUrl(design.demoVideoUrl) : null;

  useEffect(() => {
    setViewMode(design.previewHtml && design.previewHtml.trim().length > 0 ? 'interactive' : 'studio');
    setImgError(false);
  }, [design.id, design.previewHtml]);

  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullscreen]);

  const frameWidthClass =
    viewport === 'desktop'
      ? 'w-full'
      : viewport === 'tablet'
        ? 'w-full max-w-[768px]'
        : 'w-full max-w-[390px]';

  const renderControls = (inFullscreen: boolean) => (
    <div className="optical-glass-floating flex flex-col gap-2 rounded-2xl p-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-3.5 sm:py-2.5">
      <div className="grid grid-cols-2 gap-1.5 sm:flex sm:items-center">
        {hasInteractiveHtml && (
          <button
            type="button"
            onClick={() => setViewMode('interactive')}
            className={`inline-flex min-h-[40px] sm:min-h-[36px] items-center justify-center rounded-xl px-3 py-1.5 text-[12px] sm:text-[13px] font-medium whitespace-nowrap transition-colors ${
              viewMode === 'interactive'
                ? 'bg-[#6D28D9] text-white'
                : 'optical-glass-button text-[#27272F] hover:text-[#4C1D95]'
            }`}
          >
            Interactive Preview
          </button>
        )}
        <button
          type="button"
          onClick={() => setViewMode('studio')}
          className={`inline-flex min-h-[40px] sm:min-h-[36px] items-center justify-center rounded-xl px-3 py-1.5 text-[12px] sm:text-[13px] font-medium whitespace-nowrap transition-colors ${
            viewMode === 'studio'
              ? 'bg-[#6D28D9] text-white'
              : 'optical-glass-button text-[#27272F] hover:text-[#4C1D95]'
          }`}
        >
          Studio Preview
        </button>
        {resolvedVideoUrl && (
          <button
            type="button"
            onClick={() => setViewMode('video')}
            className={`col-span-2 inline-flex min-h-[40px] sm:min-h-[36px] items-center justify-center rounded-xl px-3 py-1.5 text-[12px] sm:text-[13px] font-medium whitespace-nowrap transition-colors sm:col-span-1 ${
              viewMode === 'video'
                ? 'bg-[#6D28D9] text-white'
                : 'optical-glass-button text-[#27272F] hover:text-[#4C1D95]'
            }`}
          >
            Demonstration
          </button>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        <span className="pl-1 text-[11px] font-medium text-[#71717D] sm:hidden">
          {viewMode === 'interactive' ? 'Live Sandbox' : viewMode === 'studio' ? 'Studio Frame' : 'Video'}
        </span>

        <div className="flex items-center gap-2">
          {viewMode === 'interactive' && hasInteractiveHtml && (
            <div
              role="group"
              aria-label="Preview viewport size"
              className="hidden sm:flex items-center gap-1"
            >
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                aria-label="Desktop viewport"
                aria-pressed={viewport === 'desktop'}
                className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                  viewport === 'desktop'
                    ? 'bg-[#EDE9FE] text-[#4C1D95]'
                    : 'optical-glass-button text-[#52525E] hover:text-[#111115]'
                }`}
              >
                <Monitor className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewport('tablet')}
                aria-label="Tablet viewport"
                aria-pressed={viewport === 'tablet'}
                className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                  viewport === 'tablet'
                    ? 'bg-[#EDE9FE] text-[#4C1D95]'
                    : 'optical-glass-button text-[#52525E] hover:text-[#111115]'
                }`}
              >
                <Tablet className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                aria-label="Mobile viewport"
                aria-pressed={viewport === 'mobile'}
                className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                  viewport === 'mobile'
                    ? 'bg-[#EDE9FE] text-[#4C1D95]'
                    : 'optical-glass-button text-[#52525E] hover:text-[#111115]'
                }`}
              >
                <Smartphone className="h-4 w-4" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            aria-label={inFullscreen ? 'Close expanded preview' : 'Expand preview'}
            className="optical-glass-button inline-flex min-h-[40px] sm:min-h-[36px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-1.5 text-[12px] sm:text-[13px] font-medium text-[#111115] whitespace-nowrap"
          >
            {inFullscreen ? (
              <>
                <X className="h-4 w-4" />
                <span>Close</span>
              </>
            ) : (
              <>
                <Expand className="h-3.5 w-3.5" />
                <span>Expand</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  const renderStage = (tall: boolean) => (
    <div
      className={`flex flex-col overflow-hidden rounded-2xl border border-[#111115]/[0.07] bg-[#F8F6FC] ${
        tall ? 'h-[84vh] sm:h-[82vh]' : 'h-[540px] sm:h-[600px]'
      }`}
    >
      <div className="shrink-0 p-2.5 sm:p-3">{renderControls(tall)}</div>

      <div className="min-h-0 flex-1 w-full overflow-hidden border-t border-[#111115]/[0.06] flex justify-center">
        {viewMode === 'interactive' && hasInteractiveHtml && (
          <div
            className={`h-full min-w-0 transition-[max-width] duration-300 ease-out bg-white ${frameWidthClass} ${
              viewport !== 'desktop' ? 'border-x border-[#111115]/[0.07]' : ''
            }`}
          >
            <iframe
              title={`${design.name} isolated interactive preview`}
              srcDoc={design.previewHtml}
              sandbox="allow-scripts"
              loading="lazy"
              className="block h-full w-full border-0 bg-white"
            />
          </div>
        )}

        {viewMode === 'studio' && (
          <div className="flex h-full w-full items-center justify-center p-4 sm:p-8">
            {!imgError && resolvedPreviewImg ? (
              <picture className="flex h-full w-full items-center justify-center">
                {webpSrc && <source srcSet={webpSrc} type="image/webp" />}
                <img
                  src={resolvedPreviewImg}
                  alt={`${design.name} studio visual preview`}
                  width={900}
                  height={672}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="max-h-full max-w-full rounded-xl object-contain"
                />
              </picture>
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-xl bg-gradient-to-br from-[#F5F3FF] to-[#EDE9FE] p-8 text-center">
                <div>
                  <p className="font-mono text-xs text-[#6D28D9]">Edition {design.editionNumber}</p>
                  <p className="mt-1 font-display text-2xl font-semibold text-[#111115]">
                    {design.name}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {viewMode === 'video' && resolvedVideoUrl && (
          <div className="flex h-full w-full items-center justify-center bg-[#111115] p-4">
            <video
              src={resolvedVideoUrl}
              controls
              playsInline
              preload="none"
              className="max-h-full max-w-full rounded-lg"
            />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      {renderStage(false)}
      <p className="text-[12px] text-[#71717D]">
        Interactive preview runs inside an isolated sandbox frame so preview scripts remain strictly separated from UNIQO.
      </p>

      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${design.name} expanded preview`}
          className="fixed inset-0 z-[80] flex flex-col justify-center bg-white/92 p-3 sm:p-8"
        >
          <div className="mx-auto w-full max-w-[1280px]">{renderStage(true)}</div>
        </div>
      )}
    </div>
  );
});

InteractivePreviewFrame.displayName = 'InteractivePreviewFrame';
