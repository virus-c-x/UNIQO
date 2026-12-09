import React, { Suspense, lazy } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { SkeletonCard } from './components/SkeletonCard';
import { RouterProvider, useRouter } from './lib/router';
import { SettingsProvider } from './lib/settingsContext';
import { HomePage } from './pages/HomePage';

const LimitedPage = lazy(() => import('./pages/LimitedPage'));
const DesignDetailPage = lazy(() => import('./pages/DesignDetailPage'));
const DiningPage = lazy(() => import('./pages/DiningPage'));
const SelectedWorksPage = lazy(() => import('./pages/SelectedWorksPage'));
const CustomRequestPage = lazy(() => import('./pages/CustomRequestPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function PageSkeleton() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-10 pb-20 sm:px-8 sm:pt-14">
      <div className="border-b border-[#111115]/[0.06] pb-8">
        <div className="skeleton-shimmer h-3.5 w-28 rounded" />
        <div className="skeleton-shimmer mt-3 h-10 w-80 max-w-full rounded-lg" />
        <div className="skeleton-shimmer mt-3 h-4 w-[480px] max-w-full rounded" />
      </div>
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </div>
  );
}

function AppLayout() {
  const { pathname } = useRouter();
  const normalized = pathname !== '/' && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  const isAdminRoute = normalized === '/admin' || normalized === '/admin/login';

  let content: React.ReactNode;
  if (normalized === '/') {
    content = <HomePage />;
  } else if (normalized === '/limited') {
    content = <LimitedPage />;
  } else if (normalized.startsWith('/limited/')) {
    const slug = normalized.slice('/limited/'.length);
    content = slug ? <DesignDetailPage slug={decodeURIComponent(slug)} /> : <NotFoundPage />;
  } else if (normalized === '/dining') {
    content = <DiningPage />;
  } else if (normalized === '/selected-works') {
    content = <SelectedWorksPage />;
  } else if (normalized === '/custom') {
    content = <CustomRequestPage />;
  } else if (normalized === '/about') {
    content = <AboutPage />;
  } else if (normalized === '/contact') {
    content = <ContactPage />;
  } else if (normalized === '/admin/login') {
    content = <AdminLoginPage />;
  } else if (normalized === '/admin') {
    content = <AdminDashboardPage />;
  } else {
    content = <NotFoundPage />;
  }

  if (isAdminRoute) {
    return (
      <div className="min-h-screen bg-white text-[#111115]">
        <div key={normalized} className="animate-route-enter">
          <Suspense fallback={<PageSkeleton />}>{content}</Suspense>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111115]">
      <Header />
      <main className="flex-1 pt-16">
        <div key={normalized} className="animate-route-enter">
          <Suspense fallback={<PageSkeleton />}>{content}</Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <RouterProvider>
        <AppLayout />
      </RouterProvider>
    </SettingsProvider>
  );
}
