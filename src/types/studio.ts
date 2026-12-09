export type DesignStatus = 'Available' | 'Sold';

export interface DesignEdition {
  id: string;
  slug: string;
  editionNumber: string;
  name: string;
  category: string;
  price: number;
  currency: 'USD';
  status: DesignStatus;
  shortDescription: string;
  fullDescription: string;
  deliverables: string[];
  architectureNotes: string;
  previewImage: string;
  demoVideoUrl: string | null;
  previewHtml: string;
  sortOrder?: number;
  soldAt: string | null;
  featured: boolean;
}

export type ProjectCategory = 'PROFILE LINK' | 'UNIQO DINING';

export const PROJECT_CATEGORIES: readonly ProjectCategory[] = [
  'PROFILE LINK',
  'UNIQO DINING',
] as const;

export const PROJECT_CATEGORY_LABELS: Record<ProjectCategory, string> = {
  'PROFILE LINK': 'Profile Link',
  'UNIQO DINING': 'UNIQO Dining',
};

export function isAllowedProjectCategory(raw: string): boolean {
  const normalized = raw.trim().toUpperCase().replace(/\s+/g, ' ');
  return normalized === 'PROFILE LINK' || normalized === 'UNIQO DINING';
}

export function normalizeProjectCategory(raw: string): ProjectCategory {
  const normalized = raw.trim().toUpperCase().replace(/\s+/g, ' ');
  return normalized === 'UNIQO DINING' ? 'UNIQO DINING' : 'PROFILE LINK';
}

export function getProjectCategoryLabel(raw: string): string {
  return PROJECT_CATEGORY_LABELS[normalizeProjectCategory(raw)];
}

export interface SelectedWork {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory | string;
  shortDescription: string;
  websiteUrl: string;
  previewImageUrl: string;
  videoUrl: string | null;
  sortOrder: number;
  published: boolean;
  createdAt?: string;
}

export type MediaAssetKind =
  | 'logo'
  | 'favicon'
  | 'banner'
  | 'design_preview'
  | 'project_media'
  | 'video'
  | 'general';

export interface MediaAsset {
  id: string;
  fileName: string;
  storagePath: string;
  publicUrl: string;
  bucket: string;
  assetKind: MediaAssetKind;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

export interface AboutPillar {
  number: string;
  title: string;
  description: string;
}

export interface NavLabels {
  home: string;
  limited: string;
  dining: string;
  selectedWorks: string;
  custom: string;
  about: string;
  contact: string;
}

export interface HeroSlideItem {
  id: string;
  badge: string;
  kicker: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  imageAlt: string;
  targetPath: string;
  ctaLabel: string;
}

export interface DiningSettings {
  logoUrl: string;
  kicker: string;
  headline: string;
  description: string;
  bannerUrl: string;
  bannerAlt: string;
  showcaseImageUrl: string;
  ctaLabel: string;
  projectsKicker: string;
  projectsHeading: string;
  projectsDescription: string;
}

export interface StudioControls {
  sliderAutoPlay: boolean;
  sliderIntervalMs: number;
  showDiningInNav: boolean;
  showDiningOnHome: boolean;
  showSpecialtiesOnHome: boolean;
  showFeaturedLimitedOnHome: boolean;
  acceptingCustomOrders: boolean;
  acceptingDiningOrders: boolean;
  studioNotice: string;
  homePrimaryCtaLabel: string;
  homeSecondaryCtaLabel: string;
  specialtiesKicker: string;
  specialtiesHeading: string;
  specialtiesItems: string[];
}

export interface WebsiteSettings {
  studioName: string;
  logoUrl: string;
  faviconUrl: string;
  metaTitle: string;
  metaDescription: string;
  heroBadge: string;
  heroHeadline: string;
  heroDescription: string;
  heroBannerUrl: string;
  heroCaptionKicker: string;
  heroCaptionText: string;
  heroSlides: HeroSlideItem[];
  dining: DiningSettings;
  studioControls: StudioControls;
  featuredKicker: string;
  featuredHeading: string;
  aboutKicker: string;
  aboutHeadline: string;
  aboutIntro: string;
  aboutPillars: AboutPillar[];
  contactHeadline: string;
  contactIntro: string;
  whatsappDisplay: string;
  whatsappUrl: string;
  instagramHandle: string;
  instagramUrl: string;
  githubUrl: string;
  navLabels: NavLabels;
  footerDescription: string;
  footerCopyright: string;
  footerTagline: string;
}

export type ContactMethod = 'Email' | 'Phone' | 'WhatsApp' | 'Telegram' | 'Other';
export type PaymentMethod = 'Bank Transfer' | 'Card / Stripe' | 'Cryptocurrency' | 'Other';

export interface PurchaseRequestPayload {
  designId: string;
  clientName: string;
  country: string;
  contactMethod: ContactMethod;
  contactInfo: string;
  paymentMethod: PaymentMethod;
  notes?: string;
}

export interface PurchaseRequestResponse {
  referenceId: string;
  designId: string;
  designName: string;
  status: 'Sold';
  message: string;
}

export interface CustomRequestResponse {
  referenceId: string;
  receivedAt: string;
  uploadedFilesCount: number;
  message: string;
}

export interface InquiryPayload {
  name: string;
  contactMethod: ContactMethod;
  contactInfo: string;
  subject: string;
  message: string;
}

export interface InquiryResponse {
  referenceId: string;
  receivedAt: string;
  message: string;
}

export type RequestType = 'custom' | 'purchase' | 'inquiry';
export type RequestStatus = 'New' | 'In Review' | 'Approved' | 'Completed' | 'Archived';

export interface RequestAttachment {
  storagePath: string;
  originalName: string;
  mimeType: string;
  size: number;
}

export interface CustomerRequestRecord {
  id: string;
  referenceId: string;
  requestType: RequestType;
  status: RequestStatus;
  clientName: string;
  websiteName: string | null;
  websiteType: string | null;
  ideaDescription: string | null;
  referenceWebsites: string[];
  attachments: RequestAttachment[];
  expectedBudget: string | null;
  country: string | null;
  contactMethod: string;
  contactInfo: string;
  paymentMethod: string | null;
  designId: string | null;
  designName: string | null;
  subject: string | null;
  message: string | null;
  adminNotes: string;
  createdAt: string;
}
