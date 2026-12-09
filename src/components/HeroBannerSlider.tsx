import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BUNDLED_BANNER_DINING,
  BUNDLED_BANNER_UNIQO,
  getWebpVariant,
  isSafeExternalUrl,
  resolveAssetUrl,
} from '../lib/assets';
import { Link } from '../lib/router';
import type { HeroSlideItem } from '../types/studio';

interface HeroBannerSliderProps {
  slides: HeroSlideItem[];
  studioName: string;
  autoPlay?: boolean;
  intervalMs?: number;
}

export const HeroBannerSlider: React.FC<HeroBannerSliderProps> = ({
  slides,
  studioName,
  autoPlay = true,
  intervalMs = 5000,
}) => {
  const safeSlides = slides.length > 0 ? slides : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  const count = safeSlides.length;
  const currentIndex = count > 0 ? activeIndex % count : 0;

  useEffect(() => {
    setActiveIndex(0);
    setImgErrors({});
  }, [count]);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (!autoPlay || hoverPaused || count <= 1) return;

    const delay = Number.isFinite(intervalMs) ? Math.max(2500, intervalMs) : 5000;
    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      setActiveIndex((prev) => (prev + 1) % count);
    }, delay);

    return () => window.clearInterval(timer);
  }, [autoPlay, hoverPaused, count, intervalMs, currentIndex]);

  if (count === 0) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartX.current;
    touchStartX.current = null;
    if (startX === null || count <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? startX;
    const delta = endX - startX;
    if (Math.abs(delta) > 40) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={`${studioName} promotional banners`}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') setHoverPaused(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') setHoverPaused(false);
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
      className="w-full"
    >
      <div className="relative aspect-[16/9] w-full bg-white">
        {safeSlides.map((slide, idx) => {
          const isActive = idx === currentIndex;
          const isDiningSlide =
            slide.targetPath.includes('/dining') || slide.id.includes('dining');
          const fallbackImg = isDiningSlide ? BUNDLED_BANNER_DINING : BUNDLED_BANNER_UNIQO;
          const resolvedSrc = resolveAssetUrl(slide.imageUrl);
          const hasError = Boolean(imgErrors[slide.id]);
          const finalSrc = !hasError && resolvedSrc ? resolvedSrc : fallbackImg;
          const webp = !hasError ? getWebpVariant(slide.imageUrl) : undefined;
          const slideExternal = isSafeExternalUrl(slide.targetPath);

          const mediaContent = (
            <picture className="flex h-full w-full items-center justify-center">
              {webp && <source srcSet={webp} type="image/webp" />}
              <img
                src={finalSrc}
                alt={slide.imageAlt || slide.title || `${studioName} banner`}
                width={1280}
                height={720}
                fetchPriority={idx === 0 ? 'high' : 'auto'}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => {
                  if (!hasError) {
                    setImgErrors((prev) => ({
                      ...prev,
                      [slide.id]: true,
                    }));
                  }
                }}
                className="block h-full w-full object-contain object-center"
              />
            </picture>
          );

          const slideClass = `absolute inset-0 block transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111115] ${
            isActive
              ? 'z-10 opacity-100 scale-100 pointer-events-auto'
              : 'z-0 opacity-0 scale-[1.01] pointer-events-none'
          }`;

          return slideExternal ? (
            <a
              key={slide.id}
              href={slide.targetPath}
              target="_blank"
              rel="noopener noreferrer"
              aria-hidden={!isActive}
              tabIndex={isActive ? 0 : -1}
              aria-label={slide.title || slide.imageAlt || 'Open promotional destination'}
              className={slideClass}
            >
              {mediaContent}
            </a>
          ) : (
            <Link
              key={slide.id}
              to={slide.targetPath || '/'}
              aria-hidden={!isActive}
              tabIndex={isActive ? 0 : -1}
              aria-label={slide.title || slide.imageAlt || 'Open promotional page'}
              className={slideClass}
            >
              {mediaContent}
            </Link>
          );
        })}
      </div>
    </div>
  );
};
