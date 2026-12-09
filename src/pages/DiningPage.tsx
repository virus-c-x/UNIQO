import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, QrCode, Utensils } from 'lucide-react';
import { DesignCard } from '../components/DesignCard';
import { SkeletonCard } from '../components/SkeletonCard';
import { fetchDesigns, getCachedDesigns } from '../lib/api';
import { getWebpVariant, resolveAssetUrl } from '../lib/assets';
import { Link } from '../lib/router';
import { useSettings } from '../lib/settingsContext';
import { isDiningCategory, type DesignEdition } from '../types/studio';

export const DiningPage: React.FC = () => {
  const { settings } = useSettings();
  const dining = settings.dining;
  const acceptingOrders = settings.studioControls.acceptingDiningOrders;
  const initialCached = getCachedDesigns();

  const [bannerError, setBannerError] = useState(false);
  const [designs, setDesigns] = useState<DesignEdition[]>(() => initialCached ?? []);
  const [loading, setLoading] = useState(!initialCached);
  const [error, setError] = useState<string | null>(null);

  const bannerSrc = resolveAssetUrl(dining.bannerUrl);
  const bannerWebp = getWebpVariant(dining.bannerUrl);

  useEffect(() => {
    setBannerError(false);
  }, [bannerSrc]);

  useEffect(() => {
    let active = true;
    fetchDesigns()
      .then((list) => {
        if (!active) return;
        setDesigns(list);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load UNIQO DINING projects.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const diningProjects = useMemo(
    () => designs.filter((item) => isDiningCategory(item.category)),
    [designs]
  );

  return (
    <div className="optical-refraction-field bg-white min-h-[75vh]">
      <section className="mx-auto max-w-[1200px] px-5 pt-8 pb-20 sm:px-8 sm:pt-12 sm:pb-24">
        {/* 1. Promotional Banner at the top of the page */}
        <div className="w-full">
          {!bannerError && bannerSrc ? (
            <div className="aspect-[16/9] w-full bg-[#FAFAFB]">
              <picture className="flex h-full w-full items-center justify-center">
                {bannerWebp && <source srcSet={bannerWebp} type="image/webp" />}
                <img
                  src={bannerSrc}
                  alt={dining.bannerAlt || dining.headline}
                  width={1280}
                  height={720}
                  fetchPriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setBannerError(true)}
                  className="block h-full w-full object-contain object-center"
                />
              </picture>
            </div>
          ) : (
            <div className="flex aspect-[16/9] w-full items-center justify-center bg-[#F4F4F6] p-8 text-center">
              <div>
                <QrCode className="mx-auto h-9 w-9 text-[#111115]" aria-hidden="true" />
                <p className="mt-3 font-display text-[22px] font-semibold text-[#111115]">
                  UNIQO DINING
                </p>
                <p className="mt-1 text-[13px] text-[#52525E]">
                  Digital Menus via QR Code
                </p>
              </div>
            </div>
          )}

          {/* Clean banner caption + 2. Service request button directly below the banner */}
          <div className="mt-6 border-t border-[#111115]/[0.07] pt-6">
            <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#52525E]">
              <Utensils className="h-3.5 w-3.5 text-[#111115]" aria-hidden="true" />
              <span>{dining.kicker}</span>
            </div>

            <h1
              className="mt-2.5 max-w-[26ch] font-display font-semibold tracking-[-0.03em] text-[#111115] leading-[1.08]"
              style={{ fontSize: 'clamp(1.85rem, 3.4vw, 2.85rem)', textWrap: 'balance' }}
            >
              {dining.headline}
            </h1>

            <p className="mt-3 max-w-[60ch] text-[15px] leading-[1.65] text-[#454552]">
              {dining.description}
            </p>

            {/* 2. Service Request Button directly below the banner */}
            <div className="mt-6">
              {acceptingOrders ? (
                <Link
                  to="/custom?service=dining"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#111115] px-7 py-3 text-[14px] font-medium text-white whitespace-nowrap transition-colors duration-200 hover:bg-[#27272F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111115]"
                >
                  <QrCode className="h-4 w-4" aria-hidden="true" />
                  <span>{dining.ctaLabel || 'Request QR Menu Service'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <div className="optical-glass-surface inline-flex flex-wrap items-center gap-4 rounded-2xl px-5 py-3.5">
                  <span className="text-[13px] font-medium text-[#111115]">
                    UNIQO DINING QR menu commissions are temporarily paused.
                  </span>
                  <Link
                    to="/contact"
                    className="text-[13px] font-semibold text-[#111115] underline"
                  >
                    Contact Studio
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 3. Projects Showcase below the button (Strictly filtered to "UNIQO DINING") */}
        <div className="mt-14 border-t border-[#111115]/[0.07] pt-12">
          <div className="border-b border-[#111115]/[0.07] pb-8">
            <p className="text-[13px] font-medium text-[#52525E]">{dining.projectsKicker}</p>
            <h2
              className="mt-2 font-display font-semibold tracking-[-0.03em] text-[#111115] leading-[1.1]"
              style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.25rem)', textWrap: 'balance' }}
            >
              {dining.projectsHeading}
            </h2>
            <p className="mt-2.5 max-w-[58ch] text-[15px] leading-relaxed text-[#454552]">
              {dining.projectsDescription}
            </p>
          </div>

          {loading && (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          )}

          {!loading && error && (
            <div className="optical-glass-surface mt-10 rounded-2xl p-10 text-center">
              <p className="font-display text-[18px] font-semibold text-[#111115]">
                Unable to load UNIQO DINING projects
              </p>
              <p className="mt-1.5 text-[14px] text-[#52525E]">{error}</p>
            </div>
          )}

          {!loading && !error && diningProjects.length === 0 && (
            <div className="optical-glass-surface mt-10 rounded-3xl p-10 sm:p-14 text-center">
              <p className="text-[13px] font-medium text-[#52525E]">UNIQO DINING Portfolio</p>
              <h3 className="mt-2 font-display text-[22px] font-semibold text-[#111115]">
                No UNIQO DINING projects published yet
              </h3>
              <p className="mx-auto mt-2.5 max-w-[50ch] text-[14px] leading-relaxed text-[#52525E]">
                Restaurant and café QR code menu projects added under UNIQO Dining in Limited Editions will appear here automatically.
              </p>
            </div>
          )}

          {!loading && !error && diningProjects.length > 0 && (
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {diningProjects.map((design) => (
                <DesignCard key={design.id} design={design} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default DiningPage;
