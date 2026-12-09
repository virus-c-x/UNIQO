import React, { useEffect, useState } from 'react';
import { ArrowRight, QrCode, Utensils } from 'lucide-react';
import { DesignCard } from '../components/DesignCard';
import { HeroBannerSlider } from '../components/HeroBannerSlider';
import { SkeletonCard } from '../components/SkeletonCard';
import { UniqoLogo } from '../components/UniqoLogo';
import { fetchDesigns, getCachedDesigns } from '../lib/api';
import { resolveAssetUrl } from '../lib/assets';
import { Link } from '../lib/router';
import { useSettings } from '../lib/settingsContext';
import { isDiningCategory, type DesignEdition } from '../types/studio';

export const HomePage: React.FC = () => {
  const { settings } = useSettings();
  const initialCached = getCachedDesigns();
  const [designs, setDesigns] = useState<DesignEdition[]>(() => {
    if (!initialCached) return [];
    const profileOnly = initialCached.filter((d) => !isDiningCategory(d.category));
    const featuredList = profileOnly.filter((d) => d.featured);
    return (featuredList.length > 0 ? featuredList : profileOnly).slice(0, 3);
  });
  const [loading, setLoading] = useState(!initialCached);
  const [error, setError] = useState<string | null>(null);
  const [diningImgError, setDiningImgError] = useState(false);

  const controls = settings.studioControls;
  const diningShowcaseSrc = resolveAssetUrl(settings.dining.showcaseImageUrl);

  useEffect(() => {
    setDiningImgError(false);
  }, [diningShowcaseSrc]);

  useEffect(() => {
    let active = true;
    fetchDesigns()
      .then((list) => {
        if (!active) return;
        const profileOnly = list.filter((d) => !isDiningCategory(d.category));
        const featuredList = profileOnly.filter((d) => d.featured);
        setDesigns((featuredList.length > 0 ? featuredList : profileOnly).slice(0, 3));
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

  const specialtiesItems = controls.specialtiesItems;

  return (
    <div className="bg-white">
      {controls.studioNotice.trim() && (
        <div className="border-b border-[#111115]/[0.07] bg-[#FAFAFB]">
          <div className="mx-auto max-w-[1200px] px-5 py-2.5 text-center text-[13px] font-medium text-[#111115] sm:px-8">
            {controls.studioNotice}
          </div>
        </div>
      )}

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
                  <span>{controls.homePrimaryCtaLabel}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <Link
                  to="/custom"
                  className="optical-glass-button inline-flex min-h-[46px] items-center justify-center rounded-xl px-6 py-3 text-[14px] font-medium text-[#111115] whitespace-nowrap hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111115]"
                >
                  {controls.homeSecondaryCtaLabel}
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

          {/* Animated Banner Slider rotating UNIQO & UNIQO DINING automatically */}
          <div className="lg:col-span-6">
            <HeroBannerSlider
              slides={settings.heroSlides}
              studioName={settings.studioName}
              autoPlay={controls.sliderAutoPlay}
              intervalMs={controls.sliderIntervalMs}
            />
          </div>
        </div>
      </section>

      {/* Studio Focus — Link-in-Bio & Digital Profile Specialties */}
      {controls.showSpecialtiesOnHome !== false && (
        <section className="border-t border-[#111115]/[0.07] bg-white">
          <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 sm:py-14">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-md">
                <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#71717D]">
                  {controls.specialtiesKicker}
                </p>
                <h2 className="mt-2 font-display text-[24px] font-semibold tracking-[-0.02em] text-[#111115]">
                  {controls.specialtiesHeading}
                </h2>
              </div>

              <ul className="grid flex-1 grid-cols-1 gap-x-8 gap-y-3 text-[14px] text-[#27272F] sm:grid-cols-2 lg:max-w-2xl">
                {specialtiesItems.map((service, idx) => (
                  <li
                    key={`${idx}-${service}`}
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
      )}

      {/* Featured One-of-One Profile Editions */}
      {controls.showFeaturedLimitedOnHome !== false && (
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
      )}

      {/* UNIQO DINING Hospitality Division Spotlight (Strict QR Code Access) */}
      {controls.showDiningOnHome !== false && (
        <section className="border-t border-[#111115]/[0.07] bg-white">
          <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.08em] text-[#71717D]">
                  <Utensils className="h-3.5 w-3.5 text-[#111115]" aria-hidden="true" />
                  <span>{settings.dining.kicker}</span>
                </div>

                <h2 className="mt-2 font-display text-[28px] font-semibold tracking-[-0.025em] text-[#111115] sm:text-[34px]">
                  UNIQO DINING — QR Code Digital Menus
                </h2>

                <p className="mt-3 max-w-[56ch] text-[15px] leading-relaxed text-[#454552]">
                  {settings.dining.description}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-6 text-[13px] text-[#27272F]">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <QrCode className="h-4 w-4 text-[#111115]" aria-hidden="true" />
                    <span>Instant QR Code Table Access</span>
                  </span>
                  <span className="inline-flex items-center gap-2 font-medium">
                    <Utensils className="h-4 w-4 text-[#111115]" aria-hidden="true" />
                    <span>Custom Restaurant &amp; Café Design</span>
                  </span>
                </div>

                <div className="mt-8">
                  <Link
                    to="/dining"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#111115] px-6 py-3 text-[14px] font-medium text-white whitespace-nowrap transition-colors duration-200 hover:bg-[#27272F]"
                  >
                    <span>Explore UNIQO DINING</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <Link
                  to="/dining"
                  aria-label="Open UNIQO DINING digital menu showcase"
                  className="block overflow-hidden rounded-2xl border border-[#111115]/[0.08] bg-[#FAFAFB] transition-transform duration-200 hover:-translate-y-0.5"
                >
                  {!diningImgError && diningShowcaseSrc ? (
                    <img
                      src={diningShowcaseSrc}
                      alt="UNIQO DINING QR code stand and smartphone digital menu"
                      width={800}
                      height={600}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setDiningImgError(true)}
                      className="block h-auto w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[4/3] w-full items-center justify-center bg-[#F4F4F6] p-8 text-center">
                      <div>
                        <Utensils className="mx-auto h-6 w-6 text-[#111115]" aria-hidden="true" />
                        <p className="mt-2 font-display text-[18px] font-semibold text-[#111115]">
                          UNIQO DINING
                        </p>
                      </div>
                    </div>
                  )}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default HomePage;
