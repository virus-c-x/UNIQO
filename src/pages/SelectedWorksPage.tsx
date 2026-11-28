import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Film, Image as ImageIcon } from 'lucide-react';
import { SkeletonCard } from '../components/SkeletonCard';
import { fetchSelectedWorks } from '../lib/api';
import { getWebpVariant, isSafeExternalUrl, resolveAssetUrl } from '../lib/assets';
import { Link } from '../lib/router';
import type { SelectedWork } from '../types/studio';

const SelectedWorkCard: React.FC<{ work: SelectedWork; index: number }> = ({ work, index }) => {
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
        {/* Large Visual / Video Preview */}
        <div className="lg:col-span-7">
          <div className="relative overflow-hidden rounded-2xl border border-[#111115]/[0.07] bg-[#F5F3FF] aspect-[16/10]">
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
                  alt={`${work.title} client website preview`}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                />
              </picture>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F5F3FF] to-[#EDE9FE] p-8 text-center">
                <span className="font-mono text-xs text-[#6D28D9]">{work.category}</span>
                <p className="mt-2 font-display text-2xl font-semibold text-[#111115]">
                  {work.title}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Clean Metadata & Visit Action */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-[13px] text-[#52525E]">
              <span className="font-mono text-[12px] tabular-nums text-[#71717D]">
                {displayIndex}
              </span>
              <span aria-hidden="true">·</span>
              <span>{work.category}</span>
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
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#6D28D9] px-5 py-2.5 text-[14px] font-medium text-white whitespace-nowrap transition-colors duration-200 hover:bg-[#5B21B6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
              >
                <span>Visit Website</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}

            {resolvedVideo && (
              <button
                type="button"
                onClick={() => setShowVideo((prev) => !prev)}
                className="optical-glass-button inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-medium text-[#111115] whitespace-nowrap hover:text-[#4C1D95]"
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

export const SelectedWorksPage: React.FC = () => {
  const [works, setWorks] = useState<SelectedWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchSelectedWorks()
      .then((list) => {
        if (!active) return;
        setWorks(list);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load selected works.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="optical-refraction-field bg-white min-h-[70vh]">
      <section className="mx-auto max-w-[1200px] px-5 pt-10 pb-20 sm:px-8 sm:pt-14 sm:pb-24">
        <div className="border-b border-[#111115]/[0.07] pb-8">
          <p className="text-[13px] font-medium text-[#6D28D9]">Client Archive</p>
          <h1
            className="mt-2 font-display font-semibold tracking-[-0.03em] text-[#111115] leading-[1.08]"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)', textWrap: 'balance' }}
          >
            Selected Works
          </h1>
          <p className="mt-3 max-w-[58ch] text-[15px] leading-relaxed text-[#454552]">
            Websites crafted by UNIQO for clients and approved for public showcase. Each commission reflects bespoke architecture and singular visual direction.
          </p>
        </div>

        {loading && (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        )}

        {!loading && error && (
          <div className="optical-glass-surface mt-10 rounded-2xl p-10 text-center">
            <p className="font-display text-[18px] font-semibold text-[#111115]">
              Unable to load Selected Works
            </p>
            <p className="mt-1.5 text-[14px] text-[#52525E]">{error}</p>
          </div>
        )}

        {!loading && !error && works.length === 0 && (
          <div className="optical-glass-surface mt-10 rounded-3xl p-10 sm:p-14 text-center">
            <p className="text-[13px] font-medium text-[#6D28D9]">Curated Portfolio</p>
            <h2 className="mt-2 font-display text-[22px] font-semibold text-[#111115]">
              No client works published yet
            </h2>
            <p className="mx-auto mt-2.5 max-w-[50ch] text-[14px] leading-relaxed text-[#52525E]">
              Client commissions approved for public display will appear here as they are published by the studio.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/limited"
                className="optical-glass-button inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium text-[#111115] hover:text-[#4C1D95]"
              >
                <span>Explore Limited Editions</span>
              </Link>
              <Link
                to="/custom"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#6D28D9] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#5B21B6]"
              >
                <span>Commission a Website</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && works.length > 0 && (
          <div className="mt-10 space-y-8">
            {works.map((work, idx) => (
              <SelectedWorkCard key={work.id} work={work} index={idx} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default SelectedWorksPage;
