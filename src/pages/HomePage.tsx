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

const SPECIALTIES = [
  'Personal Link-in-Bio Websites',
  'Creator & Influencer Profile Websites',
  'Professional Digital Profile Pages',
  'Business Link Pages',
  'Custom Link-in-Bio Designs',
] as const;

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
        setError(err instanceof Error ? err.message : 'Unable to load profile editions.');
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
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="mb-6 inline-flex items-center gap-3 text-[13px] font-medium text-[#111115]">
                <UniqoLogo animated size="md" />
                <span aria-hidden="true" className="text-[#D4D4D8]">
                  /
                </span>
                <span className="text-[#52525E]">{settings.heroBadge}</span>
              </div>

              <h1
                className="font-display font-semibold tracking-[-0.035em] text-[#111115] leading-[1.06]"
                style={{
                  fontSize: 'clamp(2.25rem, 4.1vw, 3.6rem)',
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
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#111115] px-6 py-3 text-[14px] font-medium text-white whitespace-nowrap transition-colors duration-200 hover:bg-[#27272F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111115]"
                >
                  <span>Explore Profile Editions</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <Link
                  to="/custom"
                  className="optical-glass-button inline-flex min-h-[46px] items-center justify-center rounded-xl px-6 py-3 text-[14px] font-medium text-[#111115] whitespace-nowrap hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111115]"
                >
                  Create Your Link Page
                </Link>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 sm:mt-12">
              <div className="optical-glass-surface rounded-2xl p-4">
                <p className="text-[12px] text-[#71717D]">Ready-Made Profiles</p>
                <p className="mt-1 font-display text-[17px] font-semibold text-[#111115]">
                  One of One Ownership
                </p>
              </div>
              <div className="optical-glass-surface rounded-2xl p-4">
                <p className="text-[12px] text-[#71717D]">Exclusive Focus</p>
                <p className="mt-1 font-display text-[17px] font-semibold text-[#111115]">
                  Link-in-Bio &amp; Profiles
                </p>
              </div>
            </div>
          </div>

          {/* Uncropped Hero Banner preserving natural aspect ratio on Desktop, Tablet & Mobile */}
          <div className="lg:col-span-6">
            <div className="w-full">
              {!heroImgError && heroBannerSrc ? (
                <picture className="block w-full">
                  {heroBannerWebp && <source srcSet={heroBannerWebp} type="image/webp" />}
                  <img
                    src={heroBannerSrc}
                    alt={`${settings.studioName} Link-in-Bio studio banner`}
                    width={900}
                    height={502}
                    fetchPriority="high"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="block h-auto w-full max-w-full object-contain object-center"
                  />
                </picture>
              ) : (
                <div className="flex aspect-[16/9] w-full items-center justify-center bg-[#F4F4F6] p-10">
                  <div className="text-center">
                    <UniqoLogo animated size="md" />
                    <p className="mt-3 text-sm text-[#52525E]">One-of-One Link-in-Bio Editions</p>
                  </div>
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#71717D]">
                <span className="font-medium text-[#111115]">{settings.heroCaptionKicker}</span>
                <span>{settings.heroCaptionText}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Studio Focus — Link-in-Bio & Digital Profile Specialties */}
      <section className="border-t border-[#111115]/[0.07] bg-white">
        <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 sm:py-14">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-md">
              <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#71717D]">
                Exclusive Specialty
              </p>
              <h2 className="mt-2 font-display text-[24px] font-semibold tracking-[-0.02em] text-[#111115]">
                Designed purely for Link-in-Bio &amp; Digital Profiles
              </h2>
            </div>

            <ul className="grid flex-1 grid-cols-1 gap-x-8 gap-y-3 text-[14px] text-[#27272F] sm:grid-cols-2 lg:max-w-2xl">
              {SPECIALTIES.map((service, idx) => (
                <li
                  key={service}
                  className="flex items-baseline gap-3 border-b border-[#111115]/[0.06] pb-3"
                >
                  <span className="font-mono text-[11px] text-[#71717D]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-medium text-[#111115]">{service}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="optical-refraction-field border-t border-[#111115]/[0.07] bg-[#FAFAFB]">
        <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[13px] font-medium text-[#52525E]">{settings.featuredKicker}</p>
              <h2 className="mt-1.5 font-display text-[28px] font-semibold tracking-[-0.025em] text-[#111115] sm:text-[34px]">
                {settings.featuredHeading}
              </h2>
            </div>

            <Link
              to="/limited"
              className="optical-glass-button inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium text-[#111115] whitespace-nowrap hover:text-black"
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
                No profile editions are currently featured
              </p>
              <p className="mt-1.5 text-[14px] text-[#52525E]">
                Commission a custom Link-in-Bio design tailored to your profile.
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
