import React, { useState } from 'react';
import { ArrowUpRight, Film, Image as ImageIcon } from 'lucide-react';
import { getWebpVariant, isSafeExternalUrl, resolveAssetUrl } from '../lib/assets';
import { getProjectCategoryLabel, type SelectedWork } from '../types/studio';

export const SelectedWorkCard: React.FC<{ work: SelectedWork; index: number }> = ({ work, index }) => {
  const [showVideo, setShowVideo] = useState(false);
  const [imgError, setImgError] = useState(false);

  const resolvedImage = resolveAssetUrl(work.previewImageUrl);
  const webpSrc = getWebpVariant(work.previewImageUrl);
  const resolvedVideo = work.videoUrl ? resolveAssetUrl(work.videoUrl) : null;
  const safeHref = isSafeExternalUrl(work.websiteUrl) ? work.websiteUrl : null;
  const displayIndex = String(index + 1).padStart(2, '0');

  return (
    <article className="optical-glass-surface rounded-3xl p-4 sm:p-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-2xl border border-[#111115]/[0.07] bg-[#F4F4F6] aspect-[16/10]">
            {showVideo && resolvedVideo ? (
              <video
                src={resolvedVideo}
                controls
                playsInline
                preload="metadata"
                className="h-full w-full bg-[#111115] object-contain"
              />
            ) : !imgError && resolvedImage ? (
              <picture className="block h-full w-full">
                {webpSrc && <source srcSet={webpSrc} type="image/webp" />}
                <img
                  src={resolvedImage}
                  alt={`${work.title} preview`}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              </picture>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#FAFAFB] to-[#E4E4E7] p-8 text-center">
                <span className="font-mono text-xs text-[#52525E]">{getProjectCategoryLabel(work.category)}</span>
                <p className="mt-2 font-display text-2xl font-semibold text-[#111115]">
                  {work.title}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-[13px] text-[#52525E]">
              <span className="font-mono text-[12px] tabular-nums text-[#71717D]">
                {displayIndex}
              </span>
              <span aria-hidden="true">·</span>
              <span>{getProjectCategoryLabel(work.category)}</span>
            </div>

            <h2 className="mt-2.5 font-display text-[26px] font-semibold tracking-[-0.025em] text-[#111115] leading-tight sm:text-[30px]">
              {work.title}
            </h2>

            <p className="mt-3 text-[15px] leading-[1.65] text-[#454552]">
              {work.shortDescription}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#111115]/[0.07] pt-5">
            {safeHref && (
              <a
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#111115] px-5 py-2.5 text-[14px] font-medium text-white whitespace-nowrap transition-colors duration-200 hover:bg-[#27272F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111115]"
              >
                <span>Visit Website</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}

            {resolvedVideo && (
              <button
                type="button"
                onClick={() => setShowVideo((prev) => !prev)}
                className="optical-glass-button inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-medium text-[#111115] whitespace-nowrap hover:text-black"
              >
                {showVideo ? (
                  <>
                    <ImageIcon className="h-4 w-4" aria-hidden="true" />
                    <span>Show Preview</span>
                  </>
                ) : (
                  <>
                    <Film className="h-4 w-4" aria-hidden="true" />
                    <span>Watch Video</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
