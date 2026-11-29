import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link, useRouter } from '../lib/router';
import { useSettings } from '../lib/settingsContext';

export const AboutPage: React.FC = () => {
  const { settings } = useSettings();
  const { navigate } = useRouter();

  const renderIntroWithStudioTrigger = (introText: string) => {
    const phrase = 'UNIQO STUDIO';
    const phraseIndex = introText.indexOf(phrase);

    if (phraseIndex !== -1) {
      const before = introText.slice(0, phraseIndex);
      const after = introText.slice(phraseIndex + phrase.length);
      return (
        <>
          {before}
          UNIQO{' '}
          <span
            onClick={() => navigate('/admin/login')}
            className="cursor-text"
          >
            STUDIO
          </span>
          {after}
        </>
      );
    }

    const studioIndex = introText.indexOf('STUDIO');
    if (studioIndex !== -1) {
      const before = introText.slice(0, studioIndex);
      const after = introText.slice(studioIndex + 'STUDIO'.length);
      return (
        <>
          {before}
          <span
            onClick={() => navigate('/admin/login')}
            className="cursor-text"
          >
            STUDIO
          </span>
          {after}
        </>
      );
    }

    return (
      <>
        {introText}{' '}
        <span className="whitespace-nowrap">
          UNIQO{' '}
          <span onClick={() => navigate('/admin/login')} className="cursor-text">
            STUDIO
          </span>
          .
        </span>
      </>
    );
  };

  return (
    <div className="optical-refraction-field bg-white">
      <div className="mx-auto max-w-[920px] px-5 pt-10 pb-20 sm:px-8 sm:pt-14 sm:pb-24">
        <div className="border-b border-[#111115]/[0.07] pb-10">
          <p className="text-[13px] font-medium text-[#52525E]">{settings.aboutKicker}</p>
          <h1
            className="mt-2 font-display font-semibold tracking-[-0.03em] text-[#111115] leading-[1.08]"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)', textWrap: 'balance' }}
          >
            {settings.aboutHeadline}
          </h1>
          <p className="mt-4 max-w-[56ch] text-[16px] leading-[1.7] text-[#454552]">
            {renderIntroWithStudioTrigger(settings.aboutIntro)}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {settings.aboutPillars.map((pillar) => (
            <div key={`${pillar.number}-${pillar.title}`} className="optical-glass-surface rounded-2xl p-6">
              <p className="font-mono text-[12px] text-[#71717D]">{pillar.number}</p>
              <h2 className="mt-2 font-display text-[20px] font-semibold text-[#111115]">
                {pillar.title}
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[#52525E]">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-wrap items-center gap-3.5 border-t border-[#111115]/[0.07] pt-10">
          <Link
            to="/limited"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#111115] px-5 py-2.5 text-[14px] font-medium text-white hover:bg-[#27272F]"
          >
            <span>Explore Profile Editions</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            to="/custom"
            className="optical-glass-button inline-flex min-h-[44px] items-center rounded-xl px-5 py-2.5 text-[14px] font-medium text-[#111115] hover:text-black"
          >
            Commission a Link Page
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
