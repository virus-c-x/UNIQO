import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SelectedWorkCard } from '../components/SelectedWorkCard';
import { SkeletonCard } from '../components/SkeletonCard';
import { fetchSelectedWorks } from '../lib/api';
import { Link } from '../lib/router';
import { isDiningCategory, type SelectedWork } from '../types/studio';

export const SelectedWorksPage: React.FC = () => {
  const [works, setWorks] = useState<SelectedWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchSelectedWorks()
      .then((list) => {
        if (!active) return;
        setWorks(list);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load selected works.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const visibleWorks = useMemo(
    () => works.filter((w) => !isDiningCategory(w.category)),
    [works]
  );

  return (
    <div className="optical-refraction-field bg-white min-h-[70vh]">
      <section className="mx-auto max-w-[1200px] px-5 pt-10 pb-20 sm:px-8 sm:pt-14 sm:pb-24">
        <div className="border-b border-[#111115]/[0.07] pb-8">
          <p className="text-[13px] font-medium text-[#52525E]">Client Archive</p>
          <h1
            className="mt-2 font-display font-semibold tracking-[-0.03em] text-[#111115] leading-[1.08]"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)', textWrap: 'balance' }}
          >
            Selected Works
          </h1>
          <p className="mt-3 max-w-[58ch] text-[15px] leading-relaxed text-[#454552]">
            Link-in-Bio pages and digital profile websites created by UNIQO for clients and approved for public display.
          </p>
        </div>

        {loading && (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        )}

        {!loading && error && (
          <div className="optical-glass-surface mt-10 rounded-2xl p-10 text-center">
            <p className="font-display text-[18px] font-semibold text-[#111115]">
              Unable to load Selected Works
            </p>
            <p className="mt-1.5 text-[14px] text-[#52525E]">{error}</p>
          </div>
        )}

        {!loading && !error && visibleWorks.length === 0 && (
          <div className="optical-glass-surface mt-10 rounded-3xl p-10 sm:p-14 text-center">
            <p className="text-[13px] font-medium text-[#52525E]">Curated Portfolio</p>
            <h2 className="mt-2 font-display text-[22px] font-semibold text-[#111115]">
              No client works published yet
            </h2>
            <p className="mx-auto mt-2.5 max-w-[50ch] text-[14px] leading-relaxed text-[#52525E]">
              Client Link-in-Bio and digital profile showcases approved for public presentation will appear here once published by the studio.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                to="/limited"
                className="optical-glass-button inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-[13px] font-medium text-[#111115] hover:text-black"
              >
                <span>Explore Profile Editions</span>
              </Link>
              <Link
                to="/custom"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#111115] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#27272F]"
              >
                <span>Commission a Link Page</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        {!loading && !error && visibleWorks.length > 0 && (
          <div className="mt-10 space-y-8">
            {visibleWorks.map((work, idx) => (
              <SelectedWorkCard key={work.id} work={work} index={idx} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default SelectedWorksPage;
