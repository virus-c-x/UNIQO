import editionAtelierJpg from '../assets/images/edition_atelier_arch_1795877623894.jpg';
import editionAtelierWebp from '../assets/images/edition_atelier_arch_1795877623894.webp';
import editionFloraJpg from '../assets/images/edition_flora_commerce_1795877624501.jpg';
import editionFloraWebp from '../assets/images/edition_flora_commerce_1795877624501.webp';
import editionFormaJpg from '../assets/images/edition_forma_audio_1795877624492.jpg';
import editionFormaWebp from '../assets/images/edition_forma_audio_1795877624492.webp';
import editionMuseeJpg from '../assets/images/edition_musee_archive_1795877624287.jpg';
import editionMuseeWebp from '../assets/images/edition_musee_archive_1795877624287.webp';
import heroStudioGlassJpg from '../assets/images/hero_studio_glass_1795877624082.jpg';
import heroStudioGlassWebp from '../assets/images/hero_studio_glass_1795877624082.webp';
import uniqoDiningBannerJpg from '../assets/images/uniqo_dining_banner_1796822676685.jpg';
import uniqoDiningTableQrJpg from '../assets/images/uniqo_dining_table_qr_1796822672750.jpg';

const BASE_URL = import.meta.env.BASE_URL || '/';
const BASE_PREFIX = BASE_URL.endsWith('/') ? BASE_URL.slice(0, -1) : BASE_URL;

export const BUNDLED_BANNER_UNIQO = heroStudioGlassJpg;
export const BUNDLED_BANNER_DINING = uniqoDiningBannerJpg;

const BUNDLED_ASSETS: Record<string, string> = {
  '/src/assets/images/edition_atelier_arch_1795877623894.jpg': editionAtelierJpg,
  '/src/assets/images/edition_atelier_arch_1795877623894.webp': editionAtelierWebp,
  '/src/assets/images/edition_flora_commerce_1795877624501.jpg': editionFloraJpg,
  '/src/assets/images/edition_flora_commerce_1795877624501.webp': editionFloraWebp,
  '/src/assets/images/edition_forma_audio_1795877624492.jpg': editionFormaJpg,
  '/src/assets/images/edition_forma_audio_1795877624492.webp': editionFormaWebp,
  '/src/assets/images/edition_musee_archive_1795877624287.jpg': editionMuseeJpg,
  '/src/assets/images/edition_musee_archive_1795877624287.webp': editionMuseeWebp,
  '/src/assets/images/hero_studio_glass_1795877624082.jpg': heroStudioGlassJpg,
  '/src/assets/images/hero_studio_glass_1795877624082.webp': heroStudioGlassWebp,
  '/src/assets/images/uniqo_dining_banner_1796822676685.jpg': uniqoDiningBannerJpg,
  '/src/assets/images/uniqo_dining_table_qr_1796822672750.jpg': uniqoDiningTableQrJpg,
};

const BUNDLED_WEBP_VARIANTS: Record<string, string> = {
  '/src/assets/images/edition_atelier_arch_1795877623894.jpg': editionAtelierWebp,
  '/src/assets/images/edition_flora_commerce_1795877624501.jpg': editionFloraWebp,
  '/src/assets/images/edition_forma_audio_1795877624492.jpg': editionFormaWebp,
  '/src/assets/images/edition_musee_archive_1795877624287.jpg': editionMuseeWebp,
  '/src/assets/images/hero_studio_glass_1795877624082.jpg': heroStudioGlassWebp,
};

function stripLeadingBasePrefix(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (BASE_PREFIX && normalized.startsWith(`${BASE_PREFIX}/`)) {
    return normalized.slice(BASE_PREFIX.length);
  }
  return normalized;
}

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

  const canonical = stripLeadingBasePrefix(pathOrUrl);
  if (BUNDLED_ASSETS[canonical]) {
    return BUNDLED_ASSETS[canonical];
  }

  if (BASE_PREFIX && pathOrUrl.startsWith(`${BASE_PREFIX}/`)) {
    return pathOrUrl;
  }
  return `${BASE_PREFIX}${canonical}`;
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
  if (!url) return undefined;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return undefined;
  }

  const canonical = stripLeadingBasePrefix(url);
  if (BUNDLED_WEBP_VARIANTS[canonical]) {
    return BUNDLED_WEBP_VARIANTS[canonical];
  }
  if (canonical.startsWith('/src/assets/')) {
    return undefined;
  }

  const resolved = resolveAssetUrl(url);
  if (resolved.endsWith('.jpg') || resolved.endsWith('.png')) {
    return `${resolved.slice(0, -4)}.webp`;
  }
  return undefined;
}
