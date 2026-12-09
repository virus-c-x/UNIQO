import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DesignCard } from '../components/DesignCard';
import { SkeletonCard } from '../components/SkeletonCard';
import { fetchDesigns, getCachedDesigns } from '../lib/api';
import { Link } from '../lib/router';
import { isDiningCategory, type DesignEdition } from '../types/studio';

type StatusFilter = 'All' | 'Available' | 'Sold';

export const LimitedPage: React.FC = () => {
  const initialCached = getCachedDesigns();
  const [designs, setDesigns] = useState<DesignEdition[]>(() => initialCached ?? []);
  const [loading, setLoading] = useState(!initialCached);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<StatusFilter>('All');

  const loadCatalog = useCallback((force = false) => {
    if (force || !getCachedDesigns()) {
      setLoading(true);
    }
    setError(null);
    fetchDesigns(force)
      .then((list) => {
        setDesigns(list);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Unable to load limited profile editions.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    loadCatalog(false);
  }, [loadCatalog]);

  const profileDesigns = useMemo(
    () => designs.filter((item) => !isDiningCategory(item.category)),
    [designs]
  );

  const filteredDesigns = useMemo(() => {
    if (filter === 'All') return profileDesigns;
    return profileDesigns.filter((item) => item.status === filter);
  }, [profileDesigns, filter]);

  const counts = useMemo(() => {
    const available = profileDesigns.filter((d) => d.status === 'Available').length;
    const sold = profileDesigns.filter((d) => d.status === 'Sold').length;
    return { all: profileDesigns.length, available, sold };
  }, [profileDesigns]);

  return (
    <div className="optical-refraction-field bg-white min-h-[70vh]">
      <section className="mx-auto max-w-[1200px] px-5 pt-10 pb-20 sm:px-8 sm:pt-14 sm:pb-24">
        <div className="flex flex-col gap-6 border-b border-[#111115]/[0.07] pb-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#52525E]">Limited Collection</p>
            <h1
              className="mt-2 font-display font-semibold tracking-[-0.03em] text-[#111115] leading-[1.08]"
              style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)', textWrap: 'balance' }}
            >
              One-of-One Link-in-Bio &amp; Profile Editions
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[#454552]">
              Each ready-made digital profile edition is sold to a single owner only. Once acquired, its status switches to Sold and it is permanently retired from sale.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter editions by availability"
            className="optical-glass-surface inline-flex w-fit items-center gap-1 rounded-2xl p-1"
          >
            {(['All', 'Available', 'Sold'] as StatusFilter[]).map((tab) => {
              const active = filter === tab;
              const count =
                tab === 'All'
                  ? counts.all
                  : tab === 'Available'
                    ? counts.available
                    : counts.sold;

              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  aria-pressed={active}
                  className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 ${
                    active
                      ? 'bg-[#111115] text-white'
                      : 'text-[#52525E] hover:text-[#111115]'
                  }`}
                >
                  {tab}
                  {!loading && !error ? (
                    <span
                      className={`ml-1.5 font-mono text-[11px] tabular-nums ${
                        active ? 'text-[#D4D4D8]' : 'text-[#71717D]'
                      }`}
                    >
                      {count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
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
              Unable to load profile editions
            </p>
            <p className="mt-1.5 text-[14px] text-[#52525E]">{error}</p>
            <button
              type="button"
              onClick={() => loadCatalog(true)}
              className="mt-5 inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#111115] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#27272F]"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && filteredDesigns.length === 0 && (
          <div className="optical-glass-surface mt-10 rounded-2xl p-12 text-center">
            <p className="font-display text-[20px] font-semibold text-[#111115]">
              No {filter !== 'All' ? filter.toLowerCase() : ''} editions found
            </p>
            <p className="mt-2 text-[14px] text-[#52525E]">
              Every available One-of-One Link-in-Bio edition has found an owner, or adjust your filter to inspect archived releases.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {filter !== 'All' && (
                <button
                  type="button"
                  onClick={() => setFilter('All')}
                  className="optical-glass-button min-h-[42px] rounded-xl px-4 py-2 text-[13px] font-medium text-[#111115]"
                >
                  Show All Editions
                </button>
              )}
              <Link
                to="/custom"
                className="inline-flex min-h-[42px] items-center rounded-xl bg-[#111115] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#27272F]"
              >
                Request Custom Link-in-Bio
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && filteredDesigns.length > 0 && (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredDesigns.map((design) => (
              <DesignCard key={design.id} design={design} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default LimitedPage;
