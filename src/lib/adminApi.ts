import {
  PROJECT_CATEGORIES,
  type CustomerRequestRecord,
  type DesignEdition,
  type MediaAsset,
  type MediaAssetKind,
  type ProjectCategory,
  type RequestAttachment,
  type RequestStatus,
  type SelectedWork,
  type WebsiteSettings,
} from '../types/studio';
import { invalidateDesignCache, mapDesignRow, mapSelectedWorkRow } from './api';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';

export interface AdminSessionInfo {
  userId: string;
  email: string;
  role: string;
}

function requireClient() {
  const client = getSupabaseClient();
  if (!client || !isSupabaseConfigured()) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment.'
    );
  }
  return client;
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 90);
}

// ============================================================================
// Authentication (Verified strictly against Supabase Auth + public.admin_users)
// ============================================================================

export async function signInAdmin(email: string, password: string): Promise<AdminSessionInfo> {
  const supabase = requireClient();
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (authError || !authData.user) {
    throw new Error(authError?.message || 'Invalid credentials.');
  }

  const { data: adminRow, error: adminError } = await supabase
    .from('admin_users')
    .select('user_id, email, role')
    .eq('user_id', authData.user.id)
    .maybeSingle();

  if (adminError || !adminRow) {
    await supabase.auth.signOut();
    throw new Error(
      'This account is authenticated but not registered in public.admin_users.'
    );
  }

  return {
    userId: String(adminRow.user_id),
    email: String(adminRow.email),
    role: String(adminRow.role ?? 'owner'),
  };
}

export async function signOutAdmin(): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function getVerifiedAdminSession(): Promise<AdminSessionInfo | null> {
  const supabase = getSupabaseClient();
  if (!supabase || !isSupabaseConfigured()) return null;

  const { data: sessionData } = await supabase.auth.getSession();
  const user = sessionData.session?.user;
  if (!user) return null;

  const { data: adminRow, error } = await supabase
    .from('admin_users')
    .select('user_id, email, role')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error || !adminRow) {
    return null;
  }

  return {
    userId: String(adminRow.user_id),
    email: String(adminRow.email),
    role: String(adminRow.role ?? 'owner'),
  };
}

// ============================================================================
// A & E. Website Settings & Page Content
// ============================================================================

export async function saveWebsiteSettings(settings: WebsiteSettings): Promise<void> {
  const supabase = requireClient();
  const navPayload = {
    home: settings.navLabels.home,
    limited: settings.navLabels.limited,
    dining: settings.navLabels.dining,
    selectedWorks: settings.navLabels.selectedWorks,
    custom: settings.navLabels.custom,
    about: settings.navLabels.about,
    contact: settings.navLabels.contact,
    __studio_ext: {
      heroSlides: settings.heroSlides,
      dining: settings.dining,
      studioControls: settings.studioControls,
    },
  };

  const { error } = await supabase
    .from('website_settings')
    .upsert(
      {
        id: 1,
        studio_name: settings.studioName,
        logo_url: settings.logoUrl,
        favicon_url: settings.faviconUrl,
        meta_title: settings.metaTitle,
        meta_description: settings.metaDescription,
        hero_badge: settings.heroBadge,
        hero_headline: settings.heroHeadline,
        hero_description: settings.heroDescription,
        hero_banner_url: settings.heroBannerUrl,
        hero_caption_kicker: settings.heroCaptionKicker,
        hero_caption_text: settings.heroCaptionText,
        featured_kicker: settings.featuredKicker,
        featured_heading: settings.featuredHeading,
        about_kicker: settings.aboutKicker,
        about_headline: settings.aboutHeadline,
        about_intro: settings.aboutIntro,
        about_pillars: settings.aboutPillars,
        contact_headline: settings.contactHeadline,
        contact_intro: settings.contactIntro,
        whatsapp_display: settings.whatsappDisplay,
        whatsapp_url: settings.whatsappUrl,
        instagram_handle: settings.instagramHandle,
        instagram_url: settings.instagramUrl,
        github_url: settings.githubUrl,
        nav_labels: navPayload,
        footer_description: settings.footerDescription,
        footer_copyright: settings.footerCopyright,
        footer_tagline: settings.footerTagline,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

  if (error) {
    throw new Error(error.message || 'Unable to save website settings.');
  }
}

// ============================================================================
// B. Limited Management (One-of-One Editions CRUD)
// ============================================================================

export async function fetchAllDesignsAdmin(): Promise<DesignEdition[]> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('limited_designs')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('edition_number', { ascending: true });

  if (error) {
    throw new Error(error.message || 'Unable to load limited editions.');
  }
  return (data ?? []).map((row) => mapDesignRow(row as Record<string, unknown>));
}

export interface UpsertDesignInput {
  id?: string;
  slug: string;
  editionNumber: string;
  name: string;
  category: string;
  price: number;
  status: 'Available' | 'Sold';
  featured: boolean;
  shortDescription: string;
  fullDescription: string;
  deliverables: string[];
  architectureNotes: string;
  previewImage: string;
  demoVideoUrl: string | null;
  previewHtml: string;
  sortOrder: number;
}

export async function upsertLimitedDesign(input: UpsertDesignInput): Promise<DesignEdition> {
  const supabase = requireClient();
  const soldAt = input.status === 'Sold' ? new Date().toISOString() : null;

  const payload = {
    slug: input.slug.trim(),
    edition_number: input.editionNumber.trim() || '01',
    name: input.name.trim(),
    category: input.category.trim(),
    price: Math.max(0, Math.round(input.price)),
    currency: 'USD',
    status: input.status,
    featured: input.featured,
    short_description: input.shortDescription.trim(),
    full_description: input.fullDescription.trim(),
    deliverables: input.deliverables,
    architecture_notes: input.architectureNotes.trim(),
    preview_image_url: input.previewImage.trim(),
    demo_video_url: input.demoVideoUrl ? input.demoVideoUrl.trim() : null,
    preview_html: input.previewHtml,
    sort_order: input.sortOrder,
    sold_at: soldAt,
    updated_at: new Date().toISOString(),
  };

  const query = input.id
    ? supabase.from('limited_designs').update(payload).eq('id', input.id).select('*').single()
    : supabase.from('limited_designs').insert(payload).select('*').single();

  const { data, error } = await query;
  if (error || !data) {
    throw new Error(error?.message || 'Unable to save edition.');
  }
  invalidateDesignCache();
  return mapDesignRow(data as Record<string, unknown>);
}

export async function toggleDesignStatusAdmin(
  id: string,
  nextStatus: 'Available' | 'Sold'
): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase
    .from('limited_designs')
    .update({
      status: nextStatus,
      sold_at: nextStatus === 'Sold' ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (error) {
    throw new Error(error.message || 'Unable to update edition status.');
  }
  invalidateDesignCache();
}

export async function deleteLimitedDesignAdmin(id: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('limited_designs').delete().eq('id', id);
  if (error) {
    throw new Error(error.message || 'Unable to delete edition.');
  }
  invalidateDesignCache();
}

// ============================================================================
// C. Selected Works Management
// ============================================================================

export async function fetchAllSelectedWorksAdmin(): Promise<SelectedWork[]> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('selected_works')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message || 'Unable to load selected works.');
  }
  return (data ?? []).map((row) => mapSelectedWorkRow(row as Record<string, unknown>));
}

export interface UpsertSelectedWorkInput {
  id?: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  shortDescription: string;
  websiteUrl: string;
  previewImageUrl: string;
  videoUrl: string | null;
  sortOrder: number;
  published: boolean;
}

export async function upsertSelectedWork(input: UpsertSelectedWorkInput): Promise<SelectedWork> {
  const supabase = requireClient();
  const normalizedCategory: ProjectCategory = PROJECT_CATEGORIES.includes(input.category)
    ? input.category
    : 'PROFILE LINK';

  const payload = {
    slug: input.slug.trim(),
    title: input.title.trim(),
    category: normalizedCategory,
    short_description: input.shortDescription.trim(),
    website_url: input.websiteUrl.trim(),
    preview_image_url: input.previewImageUrl.trim(),
    video_url: input.videoUrl ? input.videoUrl.trim() : null,
    sort_order: input.sortOrder,
    published: input.published,
    updated_at: new Date().toISOString(),
  };

  const query = input.id
    ? supabase.from('selected_works').update(payload).eq('id', input.id).select('*').single()
    : supabase.from('selected_works').insert(payload).select('*').single();

  const { data, error } = await query;
  if (error || !data) {
    throw new Error(error?.message || 'Unable to save selected work.');
  }
  return mapSelectedWorkRow(data as Record<string, unknown>);
}

export async function deleteSelectedWorkAdmin(id: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('selected_works').delete().eq('id', id);
  if (error) {
    throw new Error(error.message || 'Unable to delete selected work.');
  }
}

// ============================================================================
// D. Media Library Management (Supabase Storage `uniqo-media`)
// ============================================================================

const ALLOWED_STUDIO_MEDIA_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'video/mp4',
  'video/webm',
]);
const MAX_STUDIO_MEDIA_BYTES = 50 * 1024 * 1024;

function mapMediaAssetRow(row: Record<string, unknown>): MediaAsset {
  return {
    id: String(row.id ?? ''),
    fileName: String(row.file_name ?? ''),
    storagePath: String(row.storage_path ?? ''),
    publicUrl: String(row.public_url ?? ''),
    bucket: String(row.bucket ?? 'uniqo-media'),
    assetKind: (String(row.asset_kind ?? 'general') as MediaAssetKind),
    mimeType: String(row.mime_type ?? ''),
    sizeBytes: Number(row.size_bytes ?? 0),
    createdAt: String(row.created_at ?? ''),
  };
}

export async function fetchMediaAssetsAdmin(): Promise<MediaAsset[]> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('media_assets')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message || 'Unable to load media library.');
  }
  return (data ?? []).map((row) => mapMediaAssetRow(row as Record<string, unknown>));
}

export async function uploadStudioMedia(
  file: File,
  assetKind: MediaAssetKind = 'general'
): Promise<MediaAsset> {
  const supabase = requireClient();

  if (!ALLOWED_STUDIO_MEDIA_TYPES.has(file.type)) {
    throw new Error('Unsupported file format. Allowed: PNG, JPEG, WEBP, MP4, WEBM.');
  }
  if (file.size > MAX_STUDIO_MEDIA_BYTES) {
    throw new Error('File exceeds 50 MB limit.');
  }

  const folder = assetKind.replace(/[^a-z_]/g, '');
  const storagePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${sanitizeFileName(file.name)}`;

  const { error: uploadError } = await supabase.storage
    .from('uniqo-media')
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message || 'Media upload failed.');
  }

  const { data: urlData } = supabase.storage.from('uniqo-media').getPublicUrl(storagePath);
  const publicUrl = urlData.publicUrl;

  const { data: metaRow, error: metaError } = await supabase
    .from('media_assets')
    .insert({
      file_name: file.name,
      storage_path: storagePath,
      public_url: publicUrl,
      bucket: 'uniqo-media',
      asset_kind: assetKind,
      mime_type: file.type,
      size_bytes: file.size,
    })
    .select('*')
    .single();

  if (metaError || !metaRow) {
    await supabase.storage.from('uniqo-media').remove([storagePath]);
    throw new Error(metaError?.message || 'Unable to save media metadata.');
  }

  return mapMediaAssetRow(metaRow as Record<string, unknown>);
}

export async function deleteStudioMedia(asset: MediaAsset): Promise<void> {
  const supabase = requireClient();
  const { error: storageError } = await supabase.storage
    .from(asset.bucket || 'uniqo-media')
    .remove([asset.storagePath]);

  if (storageError) {
    throw new Error(storageError.message || 'Unable to remove file from storage.');
  }

  const { error: dbError } = await supabase.from('media_assets').delete().eq('id', asset.id);
  if (dbError) {
    throw new Error(dbError.message || 'Unable to delete media record.');
  }
}

// ============================================================================
// F. Customer Requests Management (Private Admin Only)
// ============================================================================

function mapRequestRow(row: Record<string, unknown>): CustomerRequestRecord {
  const rawAttachments = Array.isArray(row.attachments) ? row.attachments : [];
  const attachments: RequestAttachment[] = rawAttachments
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const a = item as Record<string, unknown>;
      return {
        storagePath: String(a.storagePath ?? ''),
        originalName: String(a.originalName ?? 'Attachment'),
        mimeType: String(a.mimeType ?? ''),
        size: Number(a.size ?? 0),
      };
    })
    .filter((a): a is RequestAttachment => a !== null && Boolean(a.storagePath));

  return {
    id: String(row.id ?? ''),
    referenceId: String(row.reference_id ?? ''),
    requestType: (String(row.request_type ?? 'custom') as CustomerRequestRecord['requestType']),
    status: (String(row.status ?? 'New') as RequestStatus),
    clientName: String(row.client_name ?? ''),
    websiteName: row.website_name ? String(row.website_name) : null,
    websiteType: row.website_type ? String(row.website_type) : null,
    ideaDescription: row.idea_description ? String(row.idea_description) : null,
    referenceWebsites: Array.isArray(row.reference_websites)
      ? row.reference_websites.map(String)
      : [],
    attachments,
    expectedBudget: row.expected_budget ? String(row.expected_budget) : null,
    country: row.country ? String(row.country) : null,
    contactMethod: String(row.contact_method ?? ''),
    contactInfo: String(row.contact_info ?? ''),
    paymentMethod: row.payment_method ? String(row.payment_method) : null,
    designId: row.design_id ? String(row.design_id) : null,
    designName: row.design_name ? String(row.design_name) : null,
    subject: row.subject ? String(row.subject) : null,
    message: row.message ? String(row.message) : null,
    adminNotes: String(row.admin_notes ?? ''),
    createdAt: String(row.created_at ?? ''),
  };
}

export async function fetchCustomerRequestsAdmin(): Promise<CustomerRequestRecord[]> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('customer_requests')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message || 'Unable to load customer requests.');
  }
  return (data ?? []).map((row) => mapRequestRow(row as Record<string, unknown>));
}

export async function updateCustomerRequestAdmin(
  id: string,
  updates: { status?: RequestStatus; adminNotes?: string }
): Promise<void> {
  const supabase = requireClient();
  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.adminNotes !== undefined) payload.admin_notes = updates.adminNotes;

  const { error } = await supabase.from('customer_requests').update(payload).eq('id', id);
  if (error) {
    throw new Error(error.message || 'Unable to update request.');
  }
}

export async function deleteCustomerRequestAdmin(id: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('customer_requests').delete().eq('id', id);
  if (error) {
    throw new Error(error.message || 'Unable to delete request.');
  }
}

export async function createAttachmentSignedUrl(storagePath: string): Promise<string> {
  const supabase = requireClient();
  const { data, error } = await supabase.storage
    .from('client-attachments')
    .createSignedUrl(storagePath, 300);

  if (error || !data?.signedUrl) {
    throw new Error(error?.message || 'Unable to generate temporary attachment link.');
  }
  return data.signedUrl;
}
