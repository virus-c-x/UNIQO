import React, { memo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { formatPrice } from '../lib/api';
import { getWebpVariant, resolveAssetUrl } from '../lib/assets';
import { Link } from '../lib/router';
import { normalizeLimitedCategory, type DesignEdition } from '../types/studio';

interface DesignCardProps {
  design: DesignEdition;
}

export const DesignCard: React.FC<DesignCardProps> = memo(({ design }) => {
  const [imgError, setImgError] = useState(false);
  const isSold = design.status === 'Sold';
  const resolvedSrc = resolveAssetUrl(design.previewImage);
  const webpSrc = getWebpVariant(design.previewImage);

  return (
    <article className="optical-glass-surface group flex flex-col justify-between rounded-2xl p-4 transition-transform duration-200 hover:-translate-y-0.5">
      <div>
        <Link
          to={`/limited/${design.slug}`}
          className="block overflow-hidden rounded-xl bg-[#F4F4F6] aspect-[4/3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111115]"
        >
          {!imgError && resolvedSrc ? (
            <picture>
              {webpSrc && <source srcSet={webpSrc} type="image/webp" />}
              <img
                src={resolvedSrc}
                alt={`${design.name} Link-in-Bio edition preview`}
                width={900}
                height={672}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] ${
                  isSold ? 'opacity-75 grayscale' : ''
                }`}
              />
            </picture>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#FAFAFB] to-[#E4E4E7] p-6 text-center">
              <span className="font-mono text-xs text-[#52525E]">Edition {design.editionNumber}</span>
              <span className="mt-1 font-display text-lg font-semibold text-[#111115]">
                {design.name}
              </span>
            </div>
          )}
        </Link>

        <div className="mt-4 flex items-center justify-between gap-3 text-[13px]">
          <div className="flex items-center gap-2 text-[#52525E]">
            <span className="font-mono text-[12px] tabular-nums text-[#71717D]">
              No. {design.editionNumber}
            </span>
            <span aria-hidden="true">·</span>
            <span>{normalizeLimitedCategory(design.category)}</span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 font-medium whitespace-nowrap ${
              isSold ? 'text-[#71717D]' : 'text-[#111115]'
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rotate-45 ${
                isSold ? 'bg-[#A1A1AA]' : 'bg-[#111115]'
              }`}
            />
            {design.status}
          </span>
        </div>

        <h3 className="mt-2 font-display text-[20px] font-semibold tracking-[-0.02em] text-[#111115]">
          <Link
            to={`/limited/${design.slug}`}
            className="hover:text-[#52525E] transition-colors focus-visible:outline-none focus-visible:underline"
          >
            {design.name}
          </Link>
        </h3>

        <p className="mt-1.5 min-h-[42px] text-[14px] leading-relaxed text-[#52525E]">
          {design.shortDescription}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#111115]/[0.06] pt-4">
        <div>
          <span className="block text-[11px] text-[#71717D]">One-of-One Edition</span>
          <span className="font-display text-[18px] font-semibold tabular-nums text-[#111115]">
            {formatPrice(design.price)}
          </span>
        </div>

        <Link
          to={`/limited/${design.slug}`}
          className="optical-glass-button inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-[13px] font-medium text-[#111115] whitespace-nowrap shrink-0 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111115]"
        >
          <span>View Details</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
});

DesignCard.displayName = 'DesignCard';
