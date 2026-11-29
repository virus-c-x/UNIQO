import type { WebsiteSettings } from '../types/studio';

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
    'Connect directly via WhatsApp, Instagram, GitHub, or send a message regarding a Limited profile edition or Custom Link-in-Bio build.',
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
    'Independent studio specializing exclusively in Link-in-Bio and digital profile websites. Ready-made editions sold strictly One of One, alongside bespoke commissions.',
  footerCopyright: 'UNIQO Studio. Exclusive Link-in-Bio & Digital Profile Websites.',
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
