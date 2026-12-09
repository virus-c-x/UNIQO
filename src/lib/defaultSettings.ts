import type {
  DiningSettings,
  HeroSlideItem,
  StudioControls,
  WebsiteSettings,
} from '../types/studio';

export const DEFAULT_HERO_SLIDES: HeroSlideItem[] = [
  {
    id: 'slide-uniqo-profiles',
    badge: 'UNIQO Profiles',
    kicker: 'Studio Principle',
    title: 'One-of-One Link-in-Bio & Digital Profiles',
    subtitle: 'Released Once · Never Duplicated',
    imageUrl: '/src/assets/images/hero_studio_glass_1795877624082.jpg',
    imageAlt: 'UNIQO exclusive Link-in-Bio design studio showcase',
    targetPath: '/limited',
    ctaLabel: 'Explore Editions',
  },
  {
    id: 'slide-uniqo-dining',
    badge: 'UNIQO DINING',
    kicker: 'Hospitality Division',
    title: 'Digital Menus via QR Code',
    subtitle: 'Custom Restaurant & Café QR Menus',
    imageUrl: '/src/assets/images/uniqo_dining_banner_1796822676685.jpg',
    imageAlt: 'UNIQO DINING bespoke QR table stand and mobile digital restaurant menu',
    targetPath: '/dining',
    ctaLabel: 'Visit UNIQO DINING',
  },
];

export const DEFAULT_DINING_SETTINGS: DiningSettings = {
  logoUrl: '',
  kicker: 'UNIQO DINING · Hospitality Division',
  headline: 'Custom QR Code Digital Menus for Restaurants & Cafés',
  description:
    'Tailored digital menus designed for hospitality venues and accessed effortlessly by scanning a table QR code — zero apps required.',
  bannerUrl: '/src/assets/images/uniqo_dining_banner_1796822676685.jpg',
  bannerAlt: 'UNIQO DINING bespoke QR code digital menu presentation',
  showcaseImageUrl: '/src/assets/images/uniqo_dining_table_qr_1796822672750.jpg',
  ctaLabel: 'Request QR Menu Service',
  projectsKicker: 'UNIQO DINING Showcase',
  projectsHeading: 'Digital Menu Projects',
  projectsDescription:
    'Published QR code digital menus crafted by UNIQO DINING for restaurants, specialty cafés, and hospitality spaces.',
};

export const DEFAULT_SPECIALTIES_ITEMS: string[] = [
  'Personal Link-in-Bio Websites',
  'Creator & Influencer Profile Websites',
  'Professional Digital Profile Pages',
  'Business Link Pages',
  'Custom Link-in-Bio Designs',
];

export const DEFAULT_STUDIO_CONTROLS: StudioControls = {
  sliderAutoPlay: true,
  sliderIntervalMs: 5000,
  showDiningInNav: true,
  showDiningOnHome: true,
  showSpecialtiesOnHome: true,
  showFeaturedLimitedOnHome: true,
  acceptingCustomOrders: true,
  acceptingDiningOrders: true,
  studioNotice: '',
  homePrimaryCtaLabel: 'Explore Profile Editions',
  homeSecondaryCtaLabel: 'Create Your Link Page',
  specialtiesKicker: 'Exclusive Specialty',
  specialtiesHeading: 'Designed purely for Link-in-Bio & Digital Profiles',
  specialtiesItems: DEFAULT_SPECIALTIES_ITEMS,
};

export const DEFAULT_SETTINGS: WebsiteSettings = {
  studioName: 'UNIQO',
  logoUrl: '/brand/uniqo-logo.webp',
  faviconUrl: '/brand/uniqo-favicon.png',
  metaTitle: 'UNIQO — Exclusive One-of-One Link-in-Bio & Profile Websites',
  metaDescription:
    'Exclusive One-of-One design studio crafting personal Link-in-Bio websites, creator profiles, professional digital profile pages, and business link pages.',
  heroBadge: 'One-of-One Link-in-Bio Studio',
  heroHeadline: 'Bespoke Link-in-Bio & digital profile websites crafted for one owner alone.',
  heroDescription:
    'UNIQO designs exclusive Link-in-Bio pages and digital identity hubs for creators, professionals, and modern businesses. Ready-made editions are sold once and permanently retired.',
  heroBannerUrl: '/src/assets/images/hero_studio_glass_1795877624082.jpg',
  heroCaptionKicker: 'Studio Principle',
  heroCaptionText: 'Released Once · Never Duplicated',
  heroSlides: DEFAULT_HERO_SLIDES,
  dining: DEFAULT_DINING_SETTINGS,
  studioControls: DEFAULT_STUDIO_CONTROLS,
  featuredKicker: 'Limited Editions',
  featuredHeading: 'Curated One-of-One profile releases',
  aboutKicker: 'About UNIQO',
  aboutHeadline: 'A personal link page should never look mass-produced.',
  aboutIntro:
    'UNIQO STUDIO is an independent design studio dedicated exclusively to Link-in-Bio and digital profile websites. Instead of generic tree-style link templates reused across millions of accounts, we craft singular, editorial profile pages sold strictly One of One.',
  aboutPillars: [
    {
      number: '01',
      title: 'One of One Rule',
      description:
        'Every ready-made Link-in-Bio edition in our Limited collection is acquired by one client only. Once purchased, it is marked Sold and permanently withdrawn.',
    },
    {
      number: '02',
      title: 'Built Exclusively for Profiles',
      description:
        'Personal Link-in-Bio websites, creator & influencer profiles, professional digital profile pages, and business link pages — intentionally composed for mobile and desktop clarity.',
    },
    {
      number: '03',
      title: 'Custom Link-in-Bio Commissions',
      description:
        'When your presence calls for original layout, custom link hierarchy, and distinct typography from the ground up, we design your bespoke profile page around your identity.',
    },
  ],
  contactHeadline: 'Reach UNIQO Studio',
  contactIntro:
    'Connect directly via WhatsApp, Instagram, GitHub, or send a message regarding a Limited profile edition, Custom Link-in-Bio build, or UNIQO DINING QR code digital menu.',
  whatsappDisplay: '0773393440',
  whatsappUrl: 'https://wa.me/212773393440',
  instagramHandle: '@othmane_c_x',
  instagramUrl: 'https://www.instagram.com/othmane_c_x/',
  githubUrl: 'https://github.com/virus-c-x/VIRUS-',
  navLabels: {
    home: 'Home',
    limited: 'Limited',
    dining: 'UNIQO DINING',
    selectedWorks: 'Selected Works',
    custom: 'Custom',
    about: 'About',
    contact: 'Contact',
  },
  footerDescription:
    'Independent studio specializing exclusively in Link-in-Bio and digital profile websites, alongside UNIQO DINING QR code digital menus. Ready-made editions sold strictly One of One.',
  footerCopyright: 'UNIQO Studio. Exclusive Link-in-Bio & Digital Profile Websites.',
  footerTagline: 'One of One Design Philosophy',
};

const LEGACY_DINING_PATTERN = /(offline|wi-?fi|local-network|local network|without internet|no internet|zero internet)/i;

function sanitizeDiningCopy(value: string, fallback: string): string {
  const trimmed = value.trim();
  if (!trimmed || LEGACY_DINING_PATTERN.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}

function parseHeroSlides(
  raw: unknown,
  heroBannerUrl: string,
  kicker: string,
  captionText: string
): HeroSlideItem[] {
  if (Array.isArray(raw) && raw.length > 0) {
    const parsed = raw
      .map((item, idx) => {
        if (!item || typeof item !== 'object') return null;
        const obj = item as Record<string, unknown>;
        const imageUrl = String(obj.imageUrl ?? '').trim();
        if (!imageUrl) return null;
        const targetPath = String(obj.targetPath ?? '/limited');
        const isDiningSlide = targetPath.includes('/dining') || String(obj.id ?? '').includes('dining');
        const rawTitle = String(obj.title ?? '');
        const rawSubtitle = String(obj.subtitle ?? '');
        const rawAlt = String(obj.imageAlt ?? rawTitle ?? 'UNIQO showcase banner');
        return {
          id: String(obj.id ?? `slide-${idx + 1}`),
          badge: String(obj.badge ?? 'UNIQO'),
          kicker: String(obj.kicker ?? 'Featured'),
          title: isDiningSlide
            ? sanitizeDiningCopy(rawTitle, DEFAULT_HERO_SLIDES[1].title)
            : rawTitle,
          subtitle: isDiningSlide
            ? sanitizeDiningCopy(rawSubtitle, DEFAULT_HERO_SLIDES[1].subtitle)
            : rawSubtitle,
          imageUrl,
          imageAlt: isDiningSlide
            ? sanitizeDiningCopy(rawAlt, DEFAULT_HERO_SLIDES[1].imageAlt)
            : rawAlt,
          targetPath,
          ctaLabel: String(obj.ctaLabel ?? 'Explore'),
        };
      })
      .filter((s): s is HeroSlideItem => s !== null);
    if (parsed.length > 0) return parsed;
  }

  return [
    {
      ...DEFAULT_HERO_SLIDES[0],
      imageUrl: heroBannerUrl || DEFAULT_HERO_SLIDES[0].imageUrl,
      kicker: kicker || DEFAULT_HERO_SLIDES[0].kicker,
      subtitle: captionText || DEFAULT_HERO_SLIDES[0].subtitle,
    },
    DEFAULT_HERO_SLIDES[1],
  ];
}

function parseDiningSettings(raw: unknown): DiningSettings {
  if (!raw || typeof raw !== 'object') return DEFAULT_DINING_SETTINGS;
  const obj = raw as Record<string, unknown>;

  return {
    logoUrl: String(obj.logoUrl ?? DEFAULT_DINING_SETTINGS.logoUrl),
    kicker: sanitizeDiningCopy(String(obj.kicker ?? ''), DEFAULT_DINING_SETTINGS.kicker),
    headline: sanitizeDiningCopy(String(obj.headline ?? ''), DEFAULT_DINING_SETTINGS.headline),
    description: sanitizeDiningCopy(
      String(obj.description ?? ''),
      DEFAULT_DINING_SETTINGS.description
    ),
    bannerUrl: String(obj.bannerUrl ?? DEFAULT_DINING_SETTINGS.bannerUrl),
    bannerAlt: sanitizeDiningCopy(String(obj.bannerAlt ?? ''), DEFAULT_DINING_SETTINGS.bannerAlt),
    showcaseImageUrl: String(obj.showcaseImageUrl ?? DEFAULT_DINING_SETTINGS.showcaseImageUrl),
    ctaLabel: sanitizeDiningCopy(String(obj.ctaLabel ?? ''), DEFAULT_DINING_SETTINGS.ctaLabel),
    projectsKicker: sanitizeDiningCopy(
      String(obj.projectsKicker ?? ''),
      DEFAULT_DINING_SETTINGS.projectsKicker
    ),
    projectsHeading: sanitizeDiningCopy(
      String(obj.projectsHeading ?? ''),
      DEFAULT_DINING_SETTINGS.projectsHeading
    ),
    projectsDescription: sanitizeDiningCopy(
      String(obj.projectsDescription ?? ''),
      DEFAULT_DINING_SETTINGS.projectsDescription
    ),
  };
}

function parseStudioControls(raw: unknown): StudioControls {
  if (!raw || typeof raw !== 'object') return DEFAULT_STUDIO_CONTROLS;
  const obj = raw as Record<string, unknown>;
  const intervalRaw = Number(obj.sliderIntervalMs ?? DEFAULT_STUDIO_CONTROLS.sliderIntervalMs);
  const rawSpecialties = Array.isArray(obj.specialtiesItems)
    ? obj.specialtiesItems
        .map((item) => String(item ?? '').trim())
        .filter((item) => Boolean(item))
    : DEFAULT_SPECIALTIES_ITEMS;

  return {
    sliderAutoPlay:
      typeof obj.sliderAutoPlay === 'boolean'
        ? obj.sliderAutoPlay
        : DEFAULT_STUDIO_CONTROLS.sliderAutoPlay,
    sliderIntervalMs:
      Number.isFinite(intervalRaw) && intervalRaw >= 2500 && intervalRaw <= 15000
        ? intervalRaw
        : DEFAULT_STUDIO_CONTROLS.sliderIntervalMs,
    showDiningInNav:
      typeof obj.showDiningInNav === 'boolean'
        ? obj.showDiningInNav
        : DEFAULT_STUDIO_CONTROLS.showDiningInNav,
    showDiningOnHome:
      typeof obj.showDiningOnHome === 'boolean'
        ? obj.showDiningOnHome
        : DEFAULT_STUDIO_CONTROLS.showDiningOnHome,
    showSpecialtiesOnHome:
      typeof obj.showSpecialtiesOnHome === 'boolean'
        ? obj.showSpecialtiesOnHome
        : DEFAULT_STUDIO_CONTROLS.showSpecialtiesOnHome,
    showFeaturedLimitedOnHome:
      typeof obj.showFeaturedLimitedOnHome === 'boolean'
        ? obj.showFeaturedLimitedOnHome
        : DEFAULT_STUDIO_CONTROLS.showFeaturedLimitedOnHome,
    acceptingCustomOrders:
      typeof obj.acceptingCustomOrders === 'boolean'
        ? obj.acceptingCustomOrders
        : DEFAULT_STUDIO_CONTROLS.acceptingCustomOrders,
    acceptingDiningOrders:
      typeof obj.acceptingDiningOrders === 'boolean'
        ? obj.acceptingDiningOrders
        : DEFAULT_STUDIO_CONTROLS.acceptingDiningOrders,
    studioNotice: String(obj.studioNotice ?? ''),
    homePrimaryCtaLabel:
      String(obj.homePrimaryCtaLabel ?? '').trim() || DEFAULT_STUDIO_CONTROLS.homePrimaryCtaLabel,
    homeSecondaryCtaLabel:
      String(obj.homeSecondaryCtaLabel ?? '').trim() ||
      DEFAULT_STUDIO_CONTROLS.homeSecondaryCtaLabel,
    specialtiesKicker:
      String(obj.specialtiesKicker ?? '').trim() || DEFAULT_STUDIO_CONTROLS.specialtiesKicker,
    specialtiesHeading:
      String(obj.specialtiesHeading ?? '').trim() || DEFAULT_STUDIO_CONTROLS.specialtiesHeading,
    specialtiesItems: rawSpecialties.length > 0 ? rawSpecialties : DEFAULT_SPECIALTIES_ITEMS,
  };
}

export function mapSettingsRow(row: Record<string, unknown>): WebsiteSettings {
  const pillarsRaw = Array.isArray(row.about_pillars) ? row.about_pillars : DEFAULT_SETTINGS.aboutPillars;
  const aboutPillars = pillarsRaw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      return {
        number: String(obj.number ?? ''),
        title: String(obj.title ?? ''),
        description: String(obj.description ?? ''),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null && Boolean(item.title));

  const navRaw =
    row.nav_labels && typeof row.nav_labels === 'object'
      ? (row.nav_labels as Record<string, unknown>)
      : {};

  const extRaw =
    navRaw.__studio_ext && typeof navRaw.__studio_ext === 'object'
      ? (navRaw.__studio_ext as Record<string, unknown>)
      : {};

  const heroBannerUrl = String(row.hero_banner_url ?? DEFAULT_SETTINGS.heroBannerUrl);
  const heroCaptionKicker = String(row.hero_caption_kicker ?? DEFAULT_SETTINGS.heroCaptionKicker);
  const heroCaptionText = String(row.hero_caption_text ?? DEFAULT_SETTINGS.heroCaptionText);

  return {
    studioName: String(row.studio_name ?? DEFAULT_SETTINGS.studioName),
    logoUrl: String(row.logo_url ?? DEFAULT_SETTINGS.logoUrl),
    faviconUrl: String(row.favicon_url ?? DEFAULT_SETTINGS.faviconUrl),
    metaTitle: String(row.meta_title ?? DEFAULT_SETTINGS.metaTitle),
    metaDescription: String(row.meta_description ?? DEFAULT_SETTINGS.metaDescription),
    heroBadge: String(row.hero_badge ?? DEFAULT_SETTINGS.heroBadge),
    heroHeadline: String(row.hero_headline ?? DEFAULT_SETTINGS.heroHeadline),
    heroDescription: String(row.hero_description ?? DEFAULT_SETTINGS.heroDescription),
    heroBannerUrl,
    heroCaptionKicker,
    heroCaptionText,
    heroSlides: parseHeroSlides(extRaw.heroSlides, heroBannerUrl, heroCaptionKicker, heroCaptionText),
    dining: parseDiningSettings(extRaw.dining),
    studioControls: parseStudioControls(extRaw.studioControls),
    featuredKicker: String(row.featured_kicker ?? DEFAULT_SETTINGS.featuredKicker),
    featuredHeading: String(row.featured_heading ?? DEFAULT_SETTINGS.featuredHeading),
    aboutKicker: String(row.about_kicker ?? DEFAULT_SETTINGS.aboutKicker),
    aboutHeadline: String(row.about_headline ?? DEFAULT_SETTINGS.aboutHeadline),
    aboutIntro: String(row.about_intro ?? DEFAULT_SETTINGS.aboutIntro),
    aboutPillars: aboutPillars.length > 0 ? aboutPillars : DEFAULT_SETTINGS.aboutPillars,
    contactHeadline: String(row.contact_headline ?? DEFAULT_SETTINGS.contactHeadline),
    contactIntro: String(row.contact_intro ?? DEFAULT_SETTINGS.contactIntro),
    whatsappDisplay: String(row.whatsapp_display ?? DEFAULT_SETTINGS.whatsappDisplay),
    whatsappUrl: String(row.whatsapp_url ?? DEFAULT_SETTINGS.whatsappUrl),
    instagramHandle: String(row.instagram_handle ?? DEFAULT_SETTINGS.instagramHandle),
    instagramUrl: String(row.instagram_url ?? DEFAULT_SETTINGS.instagramUrl),
    githubUrl: String(row.github_url ?? DEFAULT_SETTINGS.githubUrl),
    navLabels: {
      home: String(navRaw.home ?? DEFAULT_SETTINGS.navLabels.home),
      limited: String(navRaw.limited ?? DEFAULT_SETTINGS.navLabels.limited),
      dining: String(navRaw.dining ?? DEFAULT_SETTINGS.navLabels.dining),
      selectedWorks: String(navRaw.selectedWorks ?? DEFAULT_SETTINGS.navLabels.selectedWorks),
      custom: String(navRaw.custom ?? DEFAULT_SETTINGS.navLabels.custom),
      about: String(navRaw.about ?? DEFAULT_SETTINGS.navLabels.about),
      contact: String(navRaw.contact ?? DEFAULT_SETTINGS.navLabels.contact),
    },
    footerDescription: String(row.footer_description ?? DEFAULT_SETTINGS.footerDescription),
    footerCopyright: String(row.footer_copyright ?? DEFAULT_SETTINGS.footerCopyright),
    footerTagline: String(row.footer_tagline ?? DEFAULT_SETTINGS.footerTagline),
  };
}
