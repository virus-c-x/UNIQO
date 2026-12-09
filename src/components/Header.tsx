import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Link, useRouter } from '../lib/router';
import { useSettings } from '../lib/settingsContext';
import { UniqoLogo } from './UniqoLogo';

export const Header: React.FC = memo(() => {
  const { pathname } = useRouter();
  const { settings } = useSettings();
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);

  const showDining = settings.studioControls.showDiningInNav !== false;
  const isDiningRoute = pathname === '/dining' || pathname.startsWith('/dining/');

  const navLinks = useMemo(
    () => [
      { label: settings.navLabels.home || 'Home', to: '/' },
      { label: settings.navLabels.limited || 'Limited', to: '/limited' },
      ...(showDining
        ? [{ label: settings.navLabels.dining || 'UNIQO DINING', to: '/dining' }]
        : []),
      { label: settings.navLabels.selectedWorks || 'Selected Works', to: '/selected-works' },
      { label: settings.navLabels.custom || 'Custom', to: '/custom' },
      { label: settings.navLabels.about || 'About', to: '/about' },
      { label: settings.navLabels.contact || 'Contact', to: '/contact' },
    ],
    [settings.navLabels, showDining]
  );

  const openMenu = useCallback(() => {
    setMenuOpen(true);
    setMenuMounted(true);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setMenuVisible(true);
      });
    });
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    setMenuVisible(false);
  }, []);

  useEffect(() => {
    if (menuOpen || !menuMounted) return;
    const timer = window.setTimeout(() => {
      setMenuMounted(false);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [menuOpen, menuMounted]);

  useEffect(() => {
    let rafId = 0;
    const updateScroll = () => {
      rafId = 0;
      const next = window.scrollY > 14;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) closeMenu();
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [closeMenu]);

  useEffect(() => {
    if (!menuOpen) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu();
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen, closeMenu]);

  const isLinkActive = (to: string) => {
    if (to === '/') return pathname === '/';
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 h-16 bg-white border-b border-[#111115]/[0.06] transition-opacity duration-200 ease-out ${
            isScrolled ? 'opacity-0' : 'opacity-100'
          }`}
        />

        <div className="mx-auto max-w-[1224px] px-3 sm:px-6">
          <div
            className={`pointer-events-auto relative flex h-16 items-center justify-between gap-4 lg:gap-8 px-4 sm:px-6 rounded-2xl transition-[transform,background,box-shadow] duration-200 ease-out ${
              isScrolled
                ? 'translate-y-2.5 optical-glass-header'
                : 'translate-y-0 bg-transparent'
            }`}
          >
            <Link
              to="/"
              aria-label={isDiningRoute ? 'UNIQO DINING — Home' : 'UNIQO Home'}
              className="relative z-10 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111115]"
            >
              <UniqoLogo animated={false} variant={isDiningRoute ? 'dining' : 'default'} />
            </Link>

            <nav aria-label="Main navigation" className="relative z-10 hidden md:flex items-center gap-3.5 lg:gap-5 xl:gap-6">
              {navLinks.map((item) => {
                const active = isLinkActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={`relative py-1 text-[13px] lg:text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111115] ${
                      isScrolled ? 'optical-text-crisp ' : ''
                    }${
                      active ? 'text-[#111115]' : 'text-[#52525E] hover:text-[#111115]'
                    }`}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#111115] transition-transform duration-200 origin-left ${
                        active ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </Link>
                );
              })}
            </nav>

            <div className="relative z-10 flex items-center gap-3 shrink-0">
              <Link
                to={isDiningRoute ? '/custom?service=dining' : '/custom'}
                className="hidden md:inline-flex items-center justify-center rounded-xl bg-[#111115] px-3.5 lg:px-4 py-2 text-[13px] font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#27272F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111115]"
              >
                {isDiningRoute ? 'Request QR Menu' : 'Create Your Link Page'}
              </Link>

              <button
                type="button"
                onClick={menuOpen ? closeMenu : openMenu}
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation-overlay"
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#111115] transition-colors duration-150 hover:bg-[#F4F4F6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111115]"
              >
                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {menuMounted && (
        <div
          id="mobile-navigation-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className={`fixed inset-0 z-[70] md:hidden flex flex-col bg-[#FAFAFB]/[0.98] optical-refraction-field transition-opacity duration-200 ease-out ${
            menuVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <div className="mx-auto flex h-16 w-full max-w-[1224px] shrink-0 items-center justify-between px-7 sm:px-10">
            <Link
              to="/"
              onClick={closeMenu}
              aria-label={isDiningRoute ? 'UNIQO DINING — Home' : 'UNIQO Home'}
              className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111115]"
            >
              <UniqoLogo animated={false} variant={isDiningRoute ? 'dining' : 'default'} />
            </Link>

            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close navigation menu"
              className="optical-glass-button inline-flex h-11 w-11 items-center justify-center rounded-xl text-[#111115] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111115]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className={`mx-auto flex w-full max-w-[540px] flex-1 flex-col justify-between overflow-y-auto px-5 pt-4 pb-8 transition-transform duration-200 ease-out ${
              menuVisible ? 'translate-y-0' : '-translate-y-3'
            }`}
          >
            <nav
              aria-label="Mobile navigation"
              className="optical-glass-menu rounded-3xl p-3 sm:p-4"
            >
              <ul className="flex flex-col gap-1.5">
                {navLinks.map((item) => {
                  const active = isLinkActive(item.to);
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        onClick={closeMenu}
                        aria-current={active ? 'page' : undefined}
                        className={`flex min-h-[52px] items-center justify-between rounded-2xl px-4 py-3 text-[16px] font-medium transition-colors duration-150 ${
                          active
                            ? 'bg-[#111115] text-white'
                            : 'text-[#18181F] hover:bg-white/80'
                        }`}
                      >
                        <span>{item.label}</span>
                        {active ? (
                          <span className="h-2 w-2 rotate-45 bg-white" aria-hidden="true" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4 text-[#71717D]" aria-hidden="true" />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="mt-6 space-y-4">
              <Link
                to="/custom"
                onClick={closeMenu}
                className="flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-[#111115] px-6 py-3 text-[15px] font-medium text-white transition-colors duration-150 hover:bg-[#27272F]"
              >
                Create Your Link Page
              </Link>
              <p className="text-center text-[12px] text-[#71717D]">
                {settings.studioName || 'UNIQO'} Studio · {settings.footerTagline}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
});

Header.displayName = 'Header';
