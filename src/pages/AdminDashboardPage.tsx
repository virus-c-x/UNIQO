import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  LogOut,
  Sliders,
} from 'lucide-react';
import { UniqoLogo } from '../components/UniqoLogo';
import { LimitedManagerPanel } from '../components/admin/LimitedManagerPanel';
import { MediaLibraryPanel } from '../components/admin/MediaLibraryPanel';
import { RequestsPanel } from '../components/admin/RequestsPanel';
import { SelectedWorksPanel } from '../components/admin/SelectedWorksPanel';
import { SettingsContentPanel } from '../components/admin/SettingsContentPanel';
import {
  StudioOverviewPanel,
  type StudioAdminSection,
} from '../components/admin/StudioOverviewPanel';
import {
  getVerifiedAdminSession,
  signOutAdmin,
  type AdminSessionInfo,
} from '../lib/adminApi';
import { Link, useRouter } from '../lib/router';

const NAV_ITEMS: { id: StudioAdminSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview & Controls', icon: LayoutDashboard },
  { id: 'settings', label: 'Content & Banners', icon: Sliders },
  { id: 'limited', label: 'Limited Editions', icon: Layers },
  { id: 'works', label: 'Selected Works', icon: Briefcase },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'requests', label: 'Requests & Orders', icon: Inbox },
];

export const AdminDashboardPage: React.FC = () => {
  const { navigate } = useRouter();
  const [session, setSession] = useState<AdminSessionInfo | null>(null);
  const [checking, setChecking] = useState(true);
  const [section, setSection] = useState<StudioAdminSection>('overview');

  useEffect(() => {
    let active = true;
    getVerifiedAdminSession()
      .then((verified) => {
        if (!active) return;
        if (!verified) {
          navigate('/admin/login');
          return;
        }
        setSession(verified);
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleLogout = async () => {
    await signOutAdmin();
    navigate('/admin/login');
  };

  if (checking || !session) {
    return (
      <div className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8">
        <div className="skeleton-shimmer h-14 w-full rounded-2xl" />
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="skeleton-shimmer h-72 rounded-2xl lg:col-span-3" />
          <div className="skeleton-shimmer h-96 rounded-2xl lg:col-span-9" />
        </div>
      </div>
    );
  }

  return (
    <div className="optical-refraction-field min-h-screen bg-white">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#111115]/[0.07] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <Link to="/" aria-label="UNIQO Studio Home">
              <UniqoLogo animated={false} />
            </Link>
            <span aria-hidden="true" className="text-[#D4D4D8]">
              /
            </span>
            <span className="text-[13px] font-medium text-[#52525E]">UNIQO STUDIO</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-[11px] uppercase tracking-wider text-[#52525E] sm:inline">
              {session.role}
            </span>
            <span className="hidden text-[12px] text-[#71717D] md:inline">{session.email}</span>

            <Link
              to="/"
              className="optical-glass-button inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-medium text-[#111115] whitespace-nowrap"
            >
              <span>Public Site</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#111115]/[0.1] bg-white px-3 py-1.5 text-[12px] font-medium text-[#111115] hover:border-red-200 hover:bg-red-50 hover:text-red-700 whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8 sm:py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Responsive Sidebar Navigation */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24">
            <nav
              aria-label="Admin sections"
              className="optical-glass-surface flex gap-1.5 overflow-x-auto rounded-2xl p-2 lg:flex-col"
            >
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSection(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`inline-flex min-h-[42px] shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2 text-[13px] font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#111115] text-white'
                        : 'text-[#27272F] hover:bg-[#F4F4F6] hover:text-[#111115]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Management Workspace */}
          <section className="min-w-0 lg:col-span-9">
            {section === 'overview' && (
              <StudioOverviewPanel session={session} onNavigateSection={setSection} />
            )}
            {section === 'settings' && <SettingsContentPanel />}
            {section === 'limited' && <LimitedManagerPanel />}
            {section === 'works' && <SelectedWorksPanel />}
            {section === 'media' && <MediaLibraryPanel />}
            {section === 'requests' && <RequestsPanel />}
          </section>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
