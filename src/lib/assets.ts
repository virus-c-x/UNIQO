const BASE_URL = import.meta.env.BASE_URL || '/';
const BASE_PREFIX = BASE_URL.endsWith('/') ? BASE_URL.slice(0, -1) : BASE_URL;

export function resolveAssetUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return '';
  if (
    pathOrUrl.startsWith('http://') ||
    pathOrUrl.startsWith('https://') ||
    pathOrUrl.startsWith('data:') ||
    pathOrUrl.startsWith('blob:')
  ) {
    return pathOrUrl;
  }
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  if (BASE_PREFIX && normalized.startsWith(`${BASE_PREFIX}/`)) {
    return normalized;
  }
  return `${BASE_PREFIX}${normalized}`;
}

export function isSafeExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getWebpVariant(url: string): string | undefined {
  const resolved = resolveAssetUrl(url);
  if (!resolved) return undefined;
  if (resolved.startsWith('http://') || resolved.startsWith('https://')) {
    return undefined;
  }
  if (resolved.endsWith('.jpg') || resolved.endsWith('.png')) {
    return `${resolved.slice(0, -4)}.webp`;
  }
  return undefined;
}
