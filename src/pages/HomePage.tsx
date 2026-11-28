import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { DesignCard } from '../components/DesignCard';
import { SkeletonCard } from '../components/SkeletonCard';
import { UniqoLogo } from '../components/UniqoLogo';
import { fetchDesigns, getCachedDesigns } from '../lib/api';
import { getWebpVariant, resolveAssetUrl } from '../lib/assets';
import { Link } from '../lib/router';
import { useSettings } from '../lib/settingsContext';
import type { DesignEdition } from '../types/studio';

export const HomePage: React.FC = () => {
  const { settings } = useSettings();
  const initialCached = getCachedDesigns();
  const [designs, setDesigns] = useState<DesignEdition[]>(() =>
    initialCached ? initialCached.filter((d) => d.featured).slice(0, 3) : []
  );
  const [loading, setLoading] = useState(!initialCached);
  const [error, setError] = useState<string | null>(null);
  const [heroImgError, setHeroImgError] = useState(false);

  const heroBannerSrc = resolveAssetUrl(settings.heroBannerUrl);
  const heroBannerWebp = getWebpVariant(settings.heroBannerUrl);

  useEffect(() => {
    setHeroImgError(false);
  }, [heroBannerSrc]);

  useEffect(() => {
    let active = true;
    fetchDesigns()
      .then((list) => {
        if (!active) return;
        const featuredList = list.filter((d) => d.featured);
        setDesigns((featuredList.length > 0 ? featuredList : list).slice(0, 3));
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load selected designs.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="bg-white">
      <section className="mx-auto max-w-[1200px] px-5 pt-10 pb-16 sm:px-8 sm:pt-16 sm:pb-24">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="mb-6 inline-flex items-center gap-3 text-[13px] font-medium text-[#5B21B6]">
                <UniqoLogo animated size="md" />
                <span aria-hidden="true" className="text-[#D4D4D8]">
                  /
                </span>
                <span className="text-[#52525E]">{settings.heroBadge}</span>
              </div>

              <h1
                className="font-display font-semibold tracking-[-0.035em] text-[#111115] leading-[1.06]"
                style={{
                  fontSize: 'clamp(2.35rem, 4.4vw, 3.85rem)',
                  textWrap: 'balance',
                }}
              >
                {settings.heroHeadline}
              </h1>

              <p className="mt-5 max-w-[48ch] text-[16px] leading-[1.65] text-[#454552]">
                {settings.heroDescription}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/limited"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#6D28D9] px-6 py-3 text-[14px] font-medium text-white whitespace-nowrap transition-colors duration-200 hover:bg-[#5B21B6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                >
                  <span>Explore Limited</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <Link
                  to="/custom"
                  className="optical-glass-button inline-flex min-h-[46px] items-center justify-center rounded-xl px-6 py-3 text-[14px] font-medium text-[#111115] whitespace-nowrap hover:text-[#4C1D95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
                >
                  Create Your Website
                </Link>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 sm:mt-12">
              <div className="optical-glass-surface rounded-2xl p-4">
                <p className="text-[12px] text-[#71717D]">Ready-Made Rule</p>
                <p className="mt-1 font-display text-[17px] font-semibold text-[#111115]">
                  One of One Ownership
                </p>
              </div>
              <div className="optical-glass-surface rounded-2xl p-4">
                <p className="text-[12px] text-[#71717D]">Bespoke Commissions</p>
                <p className="mt-1 font-display text-[17px] font-semibold text-[#111115]">
                  Tailored From Scratch
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-3xl border border-[#111115]/[0.07] bg-[#F5F3FF] lg:min-h-[460px]">
              {!heroImgError && heroBannerSrc ? (
                <picture className="block h-full w-full">
                  {heroBannerWebp && <source srcSet={heroBannerWebp} type="image/webp" />}
                  <img
                    src={heroBannerSrc}
                    alt={`${settings.studioName} studio showcase`}
                    width={900}
                    height={502}
                    fetchPriority="high"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full object-cover"
                  />
                </picture>
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F5F3FF] via-white to-[#EDE9FE] p-10">
                  <div className="text-center">
                    <UniqoLogo animated size="md" />
                    <p className="mt-3 text-sm text-[#52525E]">One of One Digital Editions</p>
                  </div>
                </div>
              )}

              <div className="optical-glass-floating pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl px-4 py-3 sm:left-5 sm:right-auto sm:min-w-[280px]">
                <div>
                  <p className="text-[11px] font-medium text-[#5B21B6]">
                    {settings.heroCaptionKicker}
                  </p>
                  <p className="font-display text-[14px] font-semibold text-[#111115]">
                    {settings.heroCaptionText}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="optical-refraction-field border-t border-[#111115]/[0.07] bg-[#FCFBFE]">
        <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[13px] font-medium text-[#6D28D9]">{settings.featuredKicker}</p>
              <h2 className="mt-1.5 font-display text-[28px] font-semibold tracking-[-0.025em] text-[#111115] sm:text-[34px]">
                {settings.featuredHeading}
              </h2>
            </div>

            <Link
              to="/limited"
              className="optical-glass-button inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium text-[#5B21B6] whitespace-nowrap hover:text-[#4C1D95]"
            >
              <span>View all editions</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {loading && (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          )}

          {!loading && error && (
            <div className="optical-glass-surface mt-8 rounded-2xl p-8 text-center">
              <p className="text-[15px] font-medium text-[#111115]">{error}</p>
              <p className="mt-1 text-[14px] text-[#52525E]">
                Refresh the page or visit the Limited catalog directly.
              </p>
            </div>
          )}

          {!loading && !error && designs.length === 0 && (
            <div className="optical-glass-surface mt-8 rounded-2xl p-10 text-center">
              <p className="font-display text-[18px] font-semibold text-[#111115]">
                No editions are currently featured
              </p>
              <p className="mt-1.5 text-[14px] text-[#52525E]">
                Request a bespoke build tailored to your exact specifications.
              </p>
            </div>
          )}

          {!loading && !error && designs.length > 0 && (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {designs.map((design) => (
                <DesignCard key={design.id} design={design} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
