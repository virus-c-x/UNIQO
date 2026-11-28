import React, { memo, useState } from 'react';
import { getWebpVariant, resolveAssetUrl } from '../lib/assets';
import { useSettings } from '../lib/settingsContext';

interface UniqoLogoProps {
  animated?: boolean;
  size?: 'sm' | 'md';
  showWordmark?: boolean;
}

export const UniqoLogo: React.FC<UniqoLogoProps> = memo(
  ({ animated = false, size = 'sm', showWordmark = true }) => {
    const { settings } = useSettings();
    const [fallbackPng, setFallbackPng] = useState(false);

    const primaryUrl = resolveAssetUrl(settings.logoUrl || '/brand/uniqo-logo.webp');
    const webpUrl = getWebpVariant(settings.logoUrl || '/brand/uniqo-logo.webp');
    const imgSrc = fallbackPng ? resolveAssetUrl('/brand/uniqo-logo.png') : primaryUrl;
    const iconDim = size === 'md' ? 30 : 26;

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
