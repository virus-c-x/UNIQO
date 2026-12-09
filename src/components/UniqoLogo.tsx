import React, { memo, useState } from 'react';
import { getWebpVariant, resolveAssetUrl } from '../lib/assets';
import { useSettings } from '../lib/settingsContext';

interface UniqoLogoProps {
  animated?: boolean;
  size?: 'sm' | 'md';
  showWordmark?: boolean;
  variant?: 'default' | 'dining';
}

const DiningVectorMark: React.FC<{ iconDim: number }> = ({ iconDim }) => (
  <svg
    width={iconDim}
    height={iconDim}
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="shrink-0 transition-transform duration-300 ease-out group-hover:scale-[1.04]"
  >
    <rect x="1.5" y="1.5" width="25" height="25" rx="6.5" stroke="#111115" strokeWidth="1.6" />
    <path
      d="M7.5 18.5C7.5 14.3579 10.4101 11 14 11C17.5899 11 20.5 14.3579 20.5 18.5"
      stroke="#111115"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path d="M6.5 18.5H21.5" stroke="#111115" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="14" cy="8.5" r="1.25" fill="#111115" />
  </svg>
);

export const UniqoLogo: React.FC<UniqoLogoProps> = memo(
  ({ animated = false, size = 'sm', showWordmark = true, variant = 'default' }) => {
    const { settings } = useSettings();
    const [fallbackPng, setFallbackPng] = useState(false);
    const [diningImgError, setDiningImgError] = useState(false);

    const iconDim = size === 'md' ? 30 : 26;

    if (variant === 'dining') {
      const customDiningLogo = settings.dining.logoUrl?.trim();
      const resolvedDiningLogo = customDiningLogo ? resolveAssetUrl(customDiningLogo) : '';

      return (
        <span className="group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
          {resolvedDiningLogo && !diningImgError ? (
            <img
              src={resolvedDiningLogo}
              alt="UNIQO DINING mark"
              width={iconDim}
              height={iconDim}
              decoding="async"
              onError={() => setDiningImgError(true)}
              style={{ width: iconDim, height: iconDim }}
              className={`object-contain shrink-0 transition-transform duration-300 ease-out group-hover:scale-[1.04] ${
                animated ? 'animate-uniqo-mark-once' : ''
              }`}
            />
          ) : (
            <DiningVectorMark iconDim={iconDim} />
          )}
          {showWordmark && (
            <span className="inline-flex items-baseline gap-1.5 font-display text-lg font-semibold tracking-[-0.03em] text-[#111115]">
              <span>{settings.studioName || 'UNIQO'}</span>
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#52525E]">
                DINING
              </span>
            </span>
          )}
        </span>
      );
    }

    const primaryUrl = resolveAssetUrl(settings.logoUrl || '/brand/uniqo-logo.webp');
    const webpUrl = getWebpVariant(settings.logoUrl || '/brand/uniqo-logo.webp');
    const imgSrc = fallbackPng ? resolveAssetUrl('/brand/uniqo-logo.png') : primaryUrl;

    return (
      <span className="group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
        <picture className="inline-flex shrink-0 items-center justify-center">
          {!fallbackPng && webpUrl && <source srcSet={webpUrl} type="image/webp" />}
          <img
            src={imgSrc}
            alt={`${settings.studioName || 'UNIQO'} mark`}
            width={iconDim}
            height={iconDim}
            decoding="async"
            onError={() => {
              if (!fallbackPng) setFallbackPng(true);
            }}
            style={{ width: iconDim, height: iconDim }}
            className={`object-contain shrink-0 transition-transform duration-300 ease-out group-hover:scale-[1.04] ${
              animated ? 'animate-uniqo-mark-once' : ''
            }`}
          />
        </picture>
        {showWordmark && (
          <span className="font-display text-lg font-semibold tracking-[-0.03em] text-[#111115]">
            {settings.studioName || 'UNIQO'}
          </span>
        )}
      </span>
    );
  }
);

UniqoLogo.displayName = 'UniqoLogo';
