import type {
  CustomRequestResponse,
  DesignEdition,
  InquiryPayload,
  InquiryResponse,
  PurchaseRequestPayload,
  PurchaseRequestResponse,
  RequestAttachment,
  SelectedWork,
} from '../types/studio';
import { getSupabaseClient, isSupabaseConfigured } from './supabase';

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function mapDesignRow(row: Record<string, unknown>): DesignEdition {
  return {
    id: String(row.id ?? ''),
    slug: String(row.slug ?? ''),
    editionNumber: String(row.edition_number ?? '01'),
    name: String(row.name ?? ''),
    category: String(row.category ?? ''),
    price: Number(row.price ?? 0),
    currency: 'USD',
    status: row.status === 'Sold' ? 'Sold' : 'Available',
    shortDescription: String(row.short_description ?? ''),
    fullDescription: String(row.full_description ?? ''),
    deliverables: Array.isArray(row.deliverables) ? row.deliverables.map(String) : [],
    architectureNotes: String(row.architecture_notes ?? ''),
    previewImage: String(row.preview_image_url ?? ''),
    demoVideoUrl: row.demo_video_url ? String(row.demo_video_url) : null,
    previewHtml: String(row.preview_html ?? ''),
    sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 0,
    soldAt: row.sold_at ? String(row.sold_at) : null,
    featured: Boolean(row.featured),
  };
}

export function mapSelectedWorkRow(row: Record<string, unknown>): SelectedWork {
  return {
    id: String(row.id ?? ''),
    slug: String(row.slug ?? ''),
    title: String(row.title ?? ''),
    category: String(row.category ?? ''),
    shortDescription: String(row.short_description ?? ''),
    websiteUrl: String(row.website_url ?? ''),
    previewImageUrl: String(row.preview_image_url ?? ''),
    videoUrl: row.video_url ? String(row.video_url) : null,
    sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 0,
    published: Boolean(row.published),
    createdAt: row.created_at ? String(row.created_at) : undefined,
  };
}

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const message =
      typeof data.error === 'string' && data.error
        ? data.error
        : 'An unexpected studio server error occurred.';
    const fieldErrors =
      data.fieldErrors && typeof data.fieldErrors === 'object'
        ? (data.fieldErrors as Record<string, string>)
        : {};
    throw new ApiError(message, res.status, fieldErrors);
  }
  return data as T;
}

let cachedDesigns: DesignEdition[] | null = null;
let inflightDesigns: Promise<DesignEdition[]> | null = null;

export function getCachedDesigns(): DesignEdition[] | null {
  return cachedDesigns;
}

export function invalidateDesignCache(): void {
  cachedDesigns = null;
}

export async function fetchDesigns(forceRefresh = false): Promise<DesignEdition[]> {
  if (!forceRefresh && cachedDesigns) {
    return cachedDesigns;
  }
  if (!forceRefresh && inflightDesigns) {
    return inflightDesigns;
  }

  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured()) {
    inflightDesigns = (async () => {
      const { data, error } = await supabase
        .from('limited_designs')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('edition_number', { ascending: true });

      if (error) {
        throw new ApiError(error.message || 'Unable to load limited editions.', 500);
      }
      const mapped = (data ?? []).map((row) => mapDesignRow(row as Record<string, unknown>));
      cachedDesigns = mapped;
      return mapped;
    })().finally(() => {
      inflightDesigns = null;
    });

    return inflightDesigns;
  }

  inflightDesigns = fetch('/api/designs')
    .then((res) => parseJsonResponse<{ designs: DesignEdition[] }>(res))
    .then((data) => {
      cachedDesigns = data.designs;
      return data.designs;
    })
    .finally(() => {
      inflightDesigns = null;
    });

  return inflightDesigns;
}

export async function fetchDesignBySlug(slug: string): Promise<DesignEdition> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured()) {
    const { data, error } = await supabase
      .from('limited_designs')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error) {
      throw new ApiError(error.message || 'Unable to load edition.', 500);
    }
    if (!data) {
      throw new ApiError('Edition not found.', 404);
    }
    return mapDesignRow(data as Record<string, unknown>);
  }

  const res = await fetch(`/api/designs/${encodeURIComponent(slug)}`);
  const data = await parseJsonResponse<{ design: DesignEdition }>(res);
  return data.design;
}

export async function fetchSelectedWorks(): Promise<SelectedWork[]> {
  const supabase = getSupabaseClient();
  if (!supabase || !isSupabaseConfigured()) {
    return [];
  }

  const { data, error } = await supabase
    .from('selected_works')
    .select('*')
    .eq('published', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    throw new ApiError(error.message || 'Unable to load selected works.', 500);
  }

  return (data ?? []).map((row) => mapSelectedWorkRow(row as Record<string, unknown>));
}

export async function submitPurchaseRequest(
  payload: PurchaseRequestPayload
): Promise<PurchaseRequestResponse> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured()) {
    const { data, error } = await supabase.rpc('submit_purchase_request', {
      p_design_id: payload.designId,
      p_client_name: payload.clientName,
      p_country: payload.country,
      p_contact_method: payload.contactMethod,
      p_contact_info: payload.contactInfo,
      p_payment_method: payload.paymentMethod,
      p_notes: payload.notes ?? null,
    });

    if (error) {
      const msg = error.message || 'Unable to confirm One-of-One purchase request.';
      const status = msg.toLowerCase().includes('already been sold') ? 409 : 400;
      throw new ApiError(msg, status);
    }

    invalidateDesignCache();
    return data as PurchaseRequestResponse;
  }

  const res = await fetch('/api/purchase-requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const result = await parseJsonResponse<PurchaseRequestResponse>(res);
  invalidateDesignCache();
  return result;
}

const ALLOWED_ATTACHMENT_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
]);
const MAX_ATTACHMENT_SIZE = 5 * 1024 * 1024;

function sanitizeStorageName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
}

export async function submitCustomRequest(formData: FormData): Promise<CustomRequestResponse> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured()) {
    const rawFiles = formData.getAll('files').filter((f): f is File => f instanceof File && f.size > 0);
    const uploadedAttachments: RequestAttachment[] = [];

    for (const file of rawFiles.slice(0, 5)) {
      if (!ALLOWED_ATTACHMENT_TYPES.has(file.type)) {
        throw new ApiError(`"${file.name}" is unsupported. Use PNG, JPG, WEBP, or PDF.`, 400, {
          files: `"${file.name}" is unsupported.`,
        });
      }
      if (file.size > MAX_ATTACHMENT_SIZE) {
        throw new ApiError(`"${file.name}" exceeds the 5 MB limit.`, 400, {
          files: `"${file.name}" exceeds 5 MB.`,
        });
      }

      const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${sanitizeStorageName(file.name)}`;
      const storagePath = `requests/${uniqueName}`;
      const { error: uploadError } = await supabase.storage
        .from('client-attachments')
        .upload(storagePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        throw new ApiError(`Could not upload "${file.name}". Please try again.`, 500, {
          files: uploadError.message,
        });
      }

      uploadedAttachments.push({
        storagePath,
        originalName: file.name,
        mimeType: file.type,
        size: file.size,
      });
    }

    let referenceWebsites: string[] = [];
    try {
      const parsed = JSON.parse(String(formData.get('referenceWebsites') || '[]'));
      if (Array.isArray(parsed)) {
        referenceWebsites = parsed.map(String).filter(Boolean);
      }
    } catch {
      referenceWebsites = [];
    }

    const { data, error } = await supabase.rpc('submit_custom_request', {
      p_client_name: String(formData.get('clientName') || ''),
      p_website_name: String(formData.get('websiteName') || ''),
      p_website_type: String(formData.get('websiteType') || ''),
      p_idea_description: String(formData.get('ideaDescription') || ''),
      p_reference_websites: referenceWebsites,
      p_attachments: uploadedAttachments,
      p_expected_budget: String(formData.get('expectedBudget') || ''),
      p_country: String(formData.get('country') || ''),
      p_contact_method: String(formData.get('contactMethod') || ''),
      p_contact_info: String(formData.get('contactInfo') || ''),
      p_payment_method: String(formData.get('paymentMethod') || ''),
    });

    if (error) {
      throw new ApiError(error.message || 'Unable to submit custom brief.', 400);
    }

    return data as CustomRequestResponse;
  }

  const res = await fetch('/api/custom-requests', {
    method: 'POST',
    body: formData,
  });
  return parseJsonResponse<CustomRequestResponse>(res);
}

export async function submitInquiry(payload: InquiryPayload): Promise<InquiryResponse> {
  const supabase = getSupabaseClient();
  if (supabase && isSupabaseConfigured()) {
    const { data, error } = await supabase.rpc('submit_contact_inquiry', {
      p_name: payload.name,
      p_contact_method: payload.contactMethod,
      p_contact_info: payload.contactInfo,
      p_subject: payload.subject,
      p_message: payload.message,
    });

    if (error) {
      throw new ApiError(error.message || 'Unable to submit inquiry.', 400);
    }

    return data as InquiryResponse;
  }

  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonResponse<InquiryResponse>(res);
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(price);
}
