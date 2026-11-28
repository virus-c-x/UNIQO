import fs from 'fs/promises';
import path from 'path';
import type { DesignEdition } from '../src/types/studio.js';
import { INITIAL_DESIGNS } from './designsData.js';

export interface StoredPurchaseRequest {
  referenceId: string;
  designId: string;
  designName: string;
  price: number;
  clientName: string;
  country: string;
  contactMethod: string;
  contactInfo: string;
  paymentMethod: string;
  notes: string;
  createdAt: string;
}

export interface StoredCustomRequest {
  referenceId: string;
  clientName: string;
  websiteName: string;
  websiteType: string;
  ideaDescription: string;
  referenceWebsites: string[];
  uploadedFiles: Array<{
    storedName: string;
    originalName: string;
    mimeType: string;
    size: number;
  }>;
  expectedBudget: string;
  country: string;
  contactMethod: string;
  contactInfo: string;
  paymentMethod: string;
  createdAt: string;
}

export interface StoredInquiry {
  referenceId: string;
  name: string;
  contactMethod: string;
  contactInfo: string;
  subject: string;
  message: string;
  createdAt: string;
}

interface UniqoStoreData {
  designs: DesignEdition[];
  purchaseRequests: StoredPurchaseRequest[];
  customRequests: StoredCustomRequest[];
  inquiries: StoredInquiry[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'uniqo-store.json');

let writeQueue: Promise<unknown> = Promise.resolve();

export function withStoreLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.catch(() => undefined);
  return next;
}

async function ensureDirs(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

function mergeCatalogWithPersistedState(persisted: UniqoStoreData): UniqoStoreData {
  const persistedById = new Map(persisted.designs.map((d) => [d.id, d]));
  const mergedDesigns = INITIAL_DESIGNS.map((baseDesign) => {
    const existing = persistedById.get(baseDesign.id);
    if (!existing) return baseDesign;
    return {
      ...baseDesign,
      status: existing.status === 'Sold' ? 'Sold' : baseDesign.status,
      soldAt: existing.soldAt ?? baseDesign.soldAt,
    };
  });

  return {
    designs: mergedDesigns,
    purchaseRequests: Array.isArray(persisted.purchaseRequests) ? persisted.purchaseRequests : [],
    customRequests: Array.isArray(persisted.customRequests) ? persisted.customRequests : [],
    inquiries: Array.isArray(persisted.inquiries) ? persisted.inquiries : [],
  };
}

export async function readStore(): Promise<UniqoStoreData> {
  await ensureDirs();
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as UniqoStoreData;
    return mergeCatalogWithPersistedState(parsed);
  } catch {
    const initial: UniqoStoreData = {
      designs: INITIAL_DESIGNS,
      purchaseRequests: [],
      customRequests: [],
      inquiries: [],
    };
    await writeStore(initial);
    return initial;
  }
}

export async function writeStore(data: UniqoStoreData): Promise<void> {
  await ensureDirs();
  const tempPath = `${STORE_PATH}.${process.pid}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  await fs.rename(tempPath, STORE_PATH);
}
