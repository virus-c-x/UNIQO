import crypto from 'crypto';
import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs/promises';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import type { ContactMethod, PaymentMethod } from './src/types/studio.js';
import { readStore, UPLOADS_DIR, withStoreLock, writeStore } from './server/store.js';

const PORT = 3000;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_FILES = 5;

const ALLOWED_CONTACT_METHODS: ContactMethod[] = [
  'Email',
  'Phone',
  'WhatsApp',
  'Telegram',
  'Other',
];

const ALLOWED_PAYMENT_METHODS: PaymentMethod[] = [
  'Bank Transfer',
  'Card / Stripe',
  'Cryptocurrency',
  'Other',
];

const ALLOWED_MIME_EXTENSIONS: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
};

function hasValidMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;

  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mimeType === 'image/webp') {
    const riff = buffer.subarray(0, 4).toString('ascii') === 'RIFF';
    const webp = buffer.subarray(8, 12).toString('ascii') === 'WEBP';
    return riff && webp;
  }

  if (mimeType === 'application/pdf') {
    return buffer.subarray(0, 4).toString('ascii') === '%PDF';
  }

  return false;
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isValidEmail(val: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
}

function isSafeHttpUrl(val: string): boolean {
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function validateContactInfo(method: ContactMethod, info: string): string | null {
  if (!info || info.length < 3) {
    return 'Please provide your contact details.';
  }
  if (method === 'Email' && !isValidEmail(info)) {
    return 'Please enter a valid email address.';
  }
  return null;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: MAX_FILES,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_EXTENSIONS[file.mimetype]) {
      cb(new Error('Only PNG, JPG, WEBP, or PDF files are permitted.'));
      return;
    }
    cb(null, true);
  },
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Public Catalog Routes (Zero private PII exposed)
  app.get('/api/designs', async (_req: Request, res: Response) => {
    try {
      const store = await readStore();
      const publicCatalog = store.designs.map((d) => ({
        id: d.id,
        slug: d.slug,
        editionNumber: d.editionNumber,
        name: d.name,
        category: d.category,
        price: d.price,
        currency: d.currency,
        status: d.status,
        shortDescription: d.shortDescription,
        fullDescription: d.fullDescription,
        deliverables: d.deliverables,
        architectureNotes: d.architectureNotes,
        previewImage: d.previewImage,
        demoVideoUrl: d.demoVideoUrl,
        soldAt: d.soldAt,
        featured: d.featured,
      }));
      res.json({ designs: publicCatalog });
    } catch {
      res.status(500).json({ error: 'Unable to load studio catalog.' });
    }
  });

  app.get('/api/designs/:slug', async (req: Request, res: Response) => {
    try {
      const slug = cleanText(req.params.slug, 120);
      const store = await readStore();
      const design = store.designs.find((d) => d.slug === slug || d.id === slug);
      if (!design) {
        res.status(404).json({ error: 'Edition not found.' });
        return;
      }
      res.json({ design });
    } catch {
      res.status(500).json({ error: 'Unable to load design details.' });
    }
  });

  // One-of-One Purchase Request (Atomic availability lock)
  app.post('/api/purchase-requests', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const designId = cleanText(body.designId, 64);
      const clientName = cleanText(body.clientName, 120);
      const country = cleanText(body.country, 100);
      const contactMethod = cleanText(body.contactMethod, 40) as ContactMethod;
      const contactInfo = cleanText(body.contactInfo, 200);
      const paymentMethod = cleanText(body.paymentMethod, 40) as PaymentMethod;
      const notes = cleanText(body.notes, 1000);

      const fieldErrors: Record<string, string> = {};
      if (!designId) fieldErrors.designId = 'Design identifier is required.';
      if (clientName.length < 2) fieldErrors.clientName = 'Please enter your full name.';
      if (country.length < 2) fieldErrors.country = 'Please specify your country.';
      if (!ALLOWED_CONTACT_METHODS.includes(contactMethod)) {
        fieldErrors.contactMethod = 'Please choose a valid contact method.';
      } else {
        const contactErr = validateContactInfo(contactMethod, contactInfo);
        if (contactErr) fieldErrors.contactInfo = contactErr;
      }
      if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
        fieldErrors.paymentMethod = 'Please choose a preferred payment method.';
      }

      if (Object.keys(fieldErrors).length > 0) {
        res.status(400).json({ error: 'Please check the highlighted fields.', fieldErrors });
        return;
      }

      const result = await withStoreLock(async () => {
        const store = await readStore();
        const target = store.designs.find((d) => d.id === designId || d.slug === designId);
        if (!target) {
          return { statusCode: 404 as const, payload: { error: 'Edition not found.' } };
        }
        if (target.status === 'Sold') {
          return {
            statusCode: 409 as const,
            payload: {
              error: 'This One-of-One edition has already been sold and is no longer purchasable.',
            },
          };
        }

        const now = new Date().toISOString();
        const referenceId = `UNQ-ORD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

        target.status = 'Sold';
        target.soldAt = now;

        store.purchaseRequests.push({
          referenceId,
          designId: target.id,
          designName: target.name,
          price: target.price,
          clientName,
          country,
          contactMethod,
          contactInfo,
          paymentMethod,
          notes,
          createdAt: now,
        });

        await writeStore(store);

        return {
          statusCode: 201 as const,
          payload: {
            referenceId,
            designId: target.id,
            designName: target.name,
            status: 'Sold' as const,
            message: `One-of-One acquisition confirmed for ${target.name}. This edition is now permanently retired.`,
          },
        };
      });

      res.status(result.statusCode).json(result.payload);
    } catch {
      res.status(500).json({ error: 'Failed to process purchase request. Please try again.' });
    }
  });

  // Custom Website Request with validated file uploads
  app.post('/api/custom-requests', (req: Request, res: Response, next: NextFunction) => {
    upload.array('files', MAX_FILES)(req, res, async (err: unknown) => {
      if (err) {
        const message =
          err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE'
            ? 'Each uploaded file must be 5 MB or smaller.'
            : err instanceof Error
              ? err.message
              : 'File upload failed.';
        res.status(400).json({ error: message, fieldErrors: { files: message } });
        return;
      }

      try {
        const body = (req.body ?? {}) as Record<string, unknown>;
        const clientName = cleanText(body.clientName, 120);
        const websiteName = cleanText(body.websiteName, 120);
        const websiteType = cleanText(body.websiteType, 120);
        const ideaDescription = cleanText(body.ideaDescription, 4000);
        const expectedBudget = cleanText(body.expectedBudget, 100);
        const country = cleanText(body.country, 100);
        const contactMethod = cleanText(body.contactMethod, 40) as ContactMethod;
        const contactInfo = cleanText(body.contactInfo, 200);
        const paymentMethod = cleanText(body.paymentMethod, 40) as PaymentMethod;

        let referenceWebsites: string[] = [];
        if (typeof body.referenceWebsites === 'string' && body.referenceWebsites.trim()) {
          try {
            const parsed = JSON.parse(body.referenceWebsites);
            if (Array.isArray(parsed)) {
              referenceWebsites = parsed
                .map((item) => cleanText(item, 300))
                .filter(Boolean)
                .slice(0, 6);
            }
          } catch {
            referenceWebsites = [cleanText(body.referenceWebsites, 300)];
          }
        }

        const fieldErrors: Record<string, string> = {};
        if (clientName.length < 2) fieldErrors.clientName = 'Please enter your name.';
        if (websiteName.length < 2) fieldErrors.websiteName = 'Please enter a website or project name.';
        if (websiteType.length < 2) fieldErrors.websiteType = 'Please select or specify a website type.';
        if (ideaDescription.length < 20) {
          fieldErrors.ideaDescription = 'Please describe your website idea in at least 20 characters.';
        }
        if (country.length < 2) fieldErrors.country = 'Please enter your country.';

        if (!ALLOWED_CONTACT_METHODS.includes(contactMethod)) {
          fieldErrors.contactMethod = 'Please select a preferred contact method.';
        } else {
          const contactErr = validateContactInfo(contactMethod, contactInfo);
          if (contactErr) fieldErrors.contactInfo = contactErr;
        }

        if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
          fieldErrors.paymentMethod = 'Please select a preferred payment method.';
        }

        for (const refUrl of referenceWebsites) {
          if (!isSafeHttpUrl(refUrl)) {
            fieldErrors.referenceWebsites =
              'Reference links must start with https:// or http:// and be valid URLs.';
            break;
          }
        }

        const files = (req.files as Express.Multer.File[] | undefined) ?? [];
        for (const file of files) {
          if (!hasValidMagicBytes(file.buffer, file.mimetype)) {
            fieldErrors.files = `File "${file.originalname}" does not match an allowed PNG, JPG, WEBP, or PDF format.`;
            break;
          }
        }

        if (Object.keys(fieldErrors).length > 0) {
          res.status(400).json({ error: 'Please review the highlighted fields.', fieldErrors });
          return;
        }

        const savedFiles: Array<{
          storedName: string;
          originalName: string;
          mimeType: string;
          size: number;
        }> = [];

        await fs.mkdir(UPLOADS_DIR, { recursive: true });

        for (const file of files) {
          const ext = ALLOWED_MIME_EXTENSIONS[file.mimetype] || '.bin';
          const storedName = `${crypto.randomUUID()}${ext}`;
          const targetPath = path.resolve(UPLOADS_DIR, storedName);
          if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
            res.status(400).json({ error: 'Invalid upload destination.' });
            return;
          }
          await fs.writeFile(targetPath, file.buffer);
          savedFiles.push({
            storedName,
            originalName: cleanText(path.basename(file.originalname), 160),
            mimeType: file.mimetype,
            size: file.size,
          });
        }

        const now = new Date().toISOString();
        const referenceId = `UNQ-CST-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

        await withStoreLock(async () => {
          const store = await readStore();
          store.customRequests.push({
            referenceId,
            clientName,
            websiteName,
            websiteType,
            ideaDescription,
            referenceWebsites,
            uploadedFiles: savedFiles,
            expectedBudget,
            country,
            contactMethod,
            contactInfo,
            paymentMethod,
            createdAt: now,
          });
          await writeStore(store);
        });

        res.status(201).json({
          referenceId,
          receivedAt: now,
          uploadedFilesCount: savedFiles.length,
          message: 'Your custom website brief has been received securely by UNIQO.',
        });
      } catch (routeErr) {
        next(routeErr);
      }
    });
  });

  // Direct Studio Contact Inquiry
  app.post('/api/inquiries', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>;
      const name = cleanText(body.name, 120);
      const contactMethod = cleanText(body.contactMethod, 40) as ContactMethod;
      const contactInfo = cleanText(body.contactInfo, 200);
      const subject = cleanText(body.subject, 160);
      const message = cleanText(body.message, 3000);

      const fieldErrors: Record<string, string> = {};
      if (name.length < 2) fieldErrors.name = 'Please enter your name.';
      if (!ALLOWED_CONTACT_METHODS.includes(contactMethod)) {
        fieldErrors.contactMethod = 'Please choose a contact method.';
      } else {
        const contactErr = validateContactInfo(contactMethod, contactInfo);
        if (contactErr) fieldErrors.contactInfo = contactErr;
      }
      if (subject.length < 3) fieldErrors.subject = 'Please add a short subject.';
      if (message.length < 10) fieldErrors.message = 'Please include a short message (min 10 characters).';

      if (Object.keys(fieldErrors).length > 0) {
        res.status(400).json({ error: 'Please check the highlighted fields.', fieldErrors });
        return;
      }

      const now = new Date().toISOString();
      const referenceId = `UNQ-MSG-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      await withStoreLock(async () => {
        const store = await readStore();
        store.inquiries.push({
          referenceId,
          name,
          contactMethod,
          contactInfo,
          subject,
          message,
          createdAt: now,
        });
        await writeStore(store);
      });

      res.status(201).json({
        referenceId,
        receivedAt: now,
        message: 'Your message has been logged with UNIQO Studio.',
      });
    } catch {
      res.status(500).json({ error: 'Failed to submit inquiry. Please try again.' });
    }
  });

  // Vite / Static SPA Middleware
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '1y',
        immutable: true,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`UNIQO server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start UNIQO server:', err);
  process.exit(1);
});
