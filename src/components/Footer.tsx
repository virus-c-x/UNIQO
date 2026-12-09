import React, { memo } from 'react';
import { isSafeExternalUrl } from '../lib/assets';
import { Link } from '../lib/router';
import { useSettings } from '../lib/settingsContext';
import { UniqoLogo } from './UniqoLogo';

export const Footer: React.FC = memo(() => {
  const year = new Date().getFullYear();
  const { settings } = useSettings();

  return (
    <footer className="border-t border-[#111115]/[0.07] bg-white">
      <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 sm:py-14">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Link to="/" aria-label="UNIQO Home" className="inline-block">
              <UniqoLogo animated={false} />
            </Link>
            <p className="mt-3 text-[14px] leading-relaxed text-[#52525E]">
              {settings.footerDescription}
            </p>
          </div>

          <div className="flex flex-col gap-6 sm:items-end">
            <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-7 gap-y-3 text-[14px] text-[#454552]">
              <Link to="/" className="hover:text-[#111115] transition-colors whitespace-nowrap">
                {settings.navLabels.home}
              </Link>
              <Link to="/limited" className="hover:text-[#111115] transition-colors whitespace-nowrap">
                {settings.navLabels.limited}
              </Link>
              {settings.studioControls.showDiningInNav !== false && (
                <Link to="/dining" className="hover:text-[#111115] transition-colors whitespace-nowrap">
                  {settings.navLabels.dining}
                </Link>
              )}
              <Link to="/selected-works" className="hover:text-[#111115] transition-colors whitespace-nowrap">
                {settings.navLabels.selectedWorks}
              </Link>
              <Link to="/custom" className="hover:text-[#111115] transition-colors whitespace-nowrap">
                {settings.navLabels.custom}
              </Link>
              <Link to="/about" className="hover:text-[#111115] transition-colors whitespace-nowrap">
                {settings.navLabels.about}
              </Link>
              <Link to="/contact" className="hover:text-[#111115] transition-colors whitespace-nowrap">
                {settings.navLabels.contact}
              </Link>
            </nav>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[#52525E]">
              {isSafeExternalUrl(settings.whatsappUrl) && (
                <a
                  href={settings.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#111115] transition-colors whitespace-nowrap"
                >
                  WhatsApp: {settings.whatsappDisplay}
                </a>
              )}
              {isSafeExternalUrl(settings.instagramUrl) && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#111115] transition-colors whitespace-nowrap"
                >
                  Instagram: {settings.instagramHandle}
                </a>
              )}
              {isSafeExternalUrl(settings.githubUrl) && (
                <a
                  href={settings.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#111115] transition-colors whitespace-nowrap"
                >
                  GitHub
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[#111115]/[0.06] pt-6 text-[13px] text-[#71717D] sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {settings.footerCopyright}</p>
          <p>{settings.footerTagline}</p>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';
