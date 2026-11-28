import type { WebsiteSettings } from '../types/studio';

export const DEFAULT_SETTINGS: WebsiteSettings = {
  studioName: 'UNIQO',
  logoUrl: '/brand/uniqo-logo.webp',
  faviconUrl: '/brand/uniqo-favicon.png',
  metaTitle: 'UNIQO — Exclusive One-of-One Website Design Studio',
  metaDescription:
    'Exclusive One-of-One website design studio offering limited ready-made editions and bespoke custom websites.',
  heroBadge: 'One-of-One Web Studio',
  heroHeadline: 'Singular websites built to belong to one client alone.',
  heroDescription:
    'UNIQO crafts exclusive ready-made website editions and bespoke custom builds. Every limited edition is sold once and permanently retired.',
  heroBannerUrl: '/src/assets/images/hero_studio_glass_1795877624082.jpg',
  heroCaptionKicker: 'Studio Principle',
  heroCaptionText: 'Released Once · Never Duplicated',
  featuredKicker: 'Selected Editions',
  featuredHeading: 'Curated One-of-One releases',
  aboutKicker: 'About UNIQO',
  aboutHeadline: 'Design should not be sold twice.',
  aboutIntro:
    'UNIQO STUDIO is an independent website design studio built around permanence and singularity. Instead of licensing the same visual system to hundreds of brands, we release finite ready-made editions and bespoke custom builds.',
  aboutPillars: [
    {
      number: '01',
      title: 'One of One Rule',
      description:
        'Every ready-made design in our Limited collection is available to one client only. Once acquired, it is marked Sold and permanently locked.',
    },
    {
      number: '02',
      title: 'Intentional Craft',
      description:
        'Each surface, typographic ratio, and motion curve is composed deliberately for clarity, speed, and restraint across desktop and mobile devices.',
    },
    {
      number: '03',
      title: 'Bespoke Commissions',
      description:
        'When a project calls for original architecture from the ground up, we design and build directly around your brief and visual references.',
    },
  ],
  contactHeadline: 'Reach UNIQO Studio',
  contactIntro:
    'Connect directly via WhatsApp, Instagram, GitHub, or send a structured inquiry below.',
  whatsappDisplay: '0773393440',
  whatsappUrl: 'https://wa.me/212773393440',
  instagramHandle: '@othmane_c_x',
  instagramUrl: 'https://www.instagram.com/othmane_c_x/',
  githubUrl: 'https://github.com/virus-c-x/VIRUS-',
  navLabels: {
    home: 'Home',
    limited: 'Limited',
    selectedWorks: 'Selected Works',
    custom: 'Custom',
    about: 'About',
    contact: 'Contact',
  },
  footerDescription:
    'Independent website design studio. Ready-made editions sold strictly One of One, alongside bespoke custom builds.',
  footerCopyright: 'UNIQO Studio. Every ready-made edition is sold once.',
  footerTagline: 'One of One Design Philosophy',
};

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

  return {
    studioName: String(row.studio_name ?? DEFAULT_SETTINGS.studioName),
    logoUrl: String(row.logo_url ?? DEFAULT_SETTINGS.logoUrl),
    faviconUrl: String(row.favicon_url ?? DEFAULT_SETTINGS.faviconUrl),
    metaTitle: String(row.meta_title ?? DEFAULT_SETTINGS.metaTitle),
    metaDescription: String(row.meta_description ?? DEFAULT_SETTINGS.metaDescription),
    heroBadge: String(row.hero_badge ?? DEFAULT_SETTINGS.heroBadge),
    heroHeadline: String(row.hero_headline ?? DEFAULT_SETTINGS.heroHeadline),
    heroDescription: String(row.hero_description ?? DEFAULT_SETTINGS.heroDescription),
    heroBannerUrl: String(row.hero_banner_url ?? DEFAULT_SETTINGS.heroBannerUrl),
    heroCaptionKicker: String(row.hero_caption_kicker ?? DEFAULT_SETTINGS.heroCaptionKicker),
    heroCaptionText: String(row.hero_caption_text ?? DEFAULT_SETTINGS.heroCaptionText),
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
