import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const BASE_URL = import.meta.env.BASE_URL || '/';
const BASE_PREFIX = BASE_URL.endsWith('/') ? BASE_URL.slice(0, -1) : BASE_URL;

export function stripBasePath(rawPath: string): string {
  if (!rawPath) return '/';
  if (BASE_PREFIX && rawPath.startsWith(BASE_PREFIX)) {
    const stripped = rawPath.slice(BASE_PREFIX.length);
    return stripped.startsWith('/') ? stripped : `/${stripped}`;
  }
  return rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
}

export function withBasePath(appPath: string): string {
  const normalized = appPath.startsWith('/') ? appPath : `/${appPath}`;
  return `${BASE_PREFIX}${normalized}`;
}

interface RouterContextValue {
  pathname: string;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [pathname, setPathname] = useState<string>(() => {
    if (typeof window === 'undefined') return '/';
    return stripBasePath(window.location.pathname || '/');
  });

  useEffect(() => {
    const handlePopState = () => {
      setPathname(stripBasePath(window.location.pathname || '/'));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback(
    (to: string) => {
      const normalized = to.startsWith('/') ? to : `/${to}`;
      if (normalized === pathname) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      window.history.pushState({}, '', withBasePath(normalized));
      setPathname(normalized);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [pathname]
  );

  const value = useMemo(() => ({ pathname, navigate }), [pathname, navigate]);

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used inside RouterProvider');
  }
  return ctx;
}

interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
}

export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    e.preventDefault();
    onClick?.(e);
    navigate(to);
  };

  return (
    <a href={withBasePath(to)} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
