import React, { memo, useState } from 'react';
import { getWebpVariant, resolveAssetUrl } from '../lib/assets';
import { useSettings } from '../lib/settingsContext';

interface UniqoLogoProps {
  animated?: boolean;
  size?: 'sm' | 'md';
  showWordmark?: boolean;
  variant?: 'default' | 'dining';
}

export const UniqoLogo: React.FC<UniqoLogoProps> = memo(
  ({ animated = false, size = 'sm', showWordmark = true, variant = 'default' }) => {
    const { settings } = useSettings();
    const [fallbackPng, setFallbackPng] = useState(false);
    const [diningImgError, setDiningImgError] = useState(false);

    const iconDim = size === 'md' ? 30 : 26;
    const primaryUrl = resolveAssetUrl(settings.logoUrl || '/brand/uniqo-logo.webp');
    const webpUrl = getWebpVariant(settings.logoUrl || '/brand/uniqo-logo.webp');
    const imgSrc = fallbackPng ? resolveAssetUrl('/brand/uniqo-logo.png') : primaryUrl;

    const markPicture = (altText: string) => (
      <picture className="inline-flex shrink-0 items-center justify-center">
        {!fallbackPng && webpUrl && <source srcSet={webpUrl} type="image/webp" />}
        <img
          src={imgSrc}
          alt={altText}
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
    );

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
            markPicture('UNIQO DINING mark')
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

    return (
      <span className="group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
        {markPicture(`${settings.studioName || 'UNIQO'} mark`)}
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
