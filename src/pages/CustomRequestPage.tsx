import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, FileText, Plus, Trash2, Upload } from 'lucide-react';
import { ApiError, submitCustomRequest } from '../lib/api';
import { Link, useRouter } from '../lib/router';
import { useSettings } from '../lib/settingsContext';
import type { ContactMethod, CustomRequestResponse, PaymentMethod } from '../types/studio';

const PROFILE_TYPES = [
  'Personal Link-in-Bio Websites',
  'Creator & Influencer Profile Websites',
  'Professional Digital Profile Pages',
  'Business Link Pages',
  'UNIQO DINING — QR Code Digital Menu',
  'Custom Link-in-Bio Designs',
  'Other',
] as const;

const BUDGET_RANGES = [
  'Under $800',
  '$800 – $1,500',
  '$1,500 – $2,500',
  '$2,500+',
  'Custom',
] as const;

const CONTACT_METHODS: ContactMethod[] = ['Email', 'Phone', 'WhatsApp', 'Telegram', 'Other'];
const PAYMENT_METHODS: PaymentMethod[] = [
  'Bank Transfer',
  'Card / Stripe',
  'Cryptocurrency',
  'Other',
];

const ALLOWED_FILE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_FILES = 5;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const CustomRequestPage: React.FC = () => {
  const { settings } = useSettings();
  const { search } = useRouter();
  const requestedDining = new URLSearchParams(search).get('service') === 'dining';

  const [clientName, setClientName] = useState('');
  const [websiteName, setWebsiteName] = useState('');
  const [websiteType, setWebsiteType] = useState<string>(
    requestedDining ? 'UNIQO DINING — QR Code Digital Menu' : 'Personal Link-in-Bio Websites'
  );
  const [customWebsiteType, setCustomWebsiteType] = useState('');
  const [ideaDescription, setIdeaDescription] = useState('');
  const [referenceWebsites, setReferenceWebsites] = useState<string[]>(['']);
  const [files, setFiles] = useState<File[]>([]);
  const [budgetChoice, setBudgetChoice] = useState<string>('');
  const [customBudget, setCustomBudget] = useState('');
  const [country, setCountry] = useState('');
  const [contactMethod, setContactMethod] = useState<ContactMethod>('Email');
  const [contactInfo, setContactInfo] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Bank Transfer');

  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<CustomRequestResponse | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (requestedDining) {
      setWebsiteType('UNIQO DINING — QR Code Digital Menu');
    }
  }, [requestedDining]);

  const isDiningRequest = websiteType === 'UNIQO DINING — QR Code Digital Menu';
  const ordersPaused = isDiningRequest
    ? settings.studioControls.acceptingDiningOrders === false
    : settings.studioControls.acceptingCustomOrders === false;

  const handleAddFiles = (incomingList: FileList | null) => {
    if (!incomingList) return;
    const nextErrors: Record<string, string> = { ...fieldErrors };
    delete nextErrors.files;

    const incoming = Array.from(incomingList);
    const validFiles: File[] = [...files];

    for (const file of incoming) {
      if (validFiles.length >= MAX_FILES) {
        nextErrors.files = `You can attach up to ${MAX_FILES} files.`;
        break;
      }
      if (!ALLOWED_FILE_TYPES.includes(file.type)) {
        nextErrors.files = `"${file.name}" is unsupported. Use PNG, JPG, WEBP, or PDF.`;
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        nextErrors.files = `"${file.name}" exceeds the 5 MB file limit.`;
        continue;
      }
      const duplicate = validFiles.some((f) => f.name === file.name && f.size === file.size);
      if (!duplicate) {
        validFiles.push(file);
      }
    }

    setFiles(validFiles);
    setFieldErrors(nextErrors);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== index));
    if (fieldErrors.files) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy.files;
        return copy;
      });
    }
  };

  const updateRefUrl = (index: number, value: string) => {
    setReferenceWebsites((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  };

  const addRefUrlField = () => {
    if (referenceWebsites.length >= 5) return;
    setReferenceWebsites((prev) => [...prev, '']);
  };

  const removeRefUrlField = (index: number) => {
    setReferenceWebsites((prev) => {
      const next = prev.filter((_, idx) => idx !== index);
      return next.length > 0 ? next : [''];
    });
  };

  const resolvedWebsiteType =
    websiteType === 'Other' ? customWebsiteType.trim() : websiteType;

  const resolvedBudget =
    budgetChoice === 'Custom' ? customBudget.trim() : budgetChoice;

  const contactPlaceholder =
    contactMethod === 'Email'
      ? 'name@domain.com'
      : contactMethod === 'Telegram'
        ? '@username'
        : contactMethod === 'Other'
          ? 'Specify platform and handle'
          : '+212 700 000 000';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (clientName.trim().length < 2) {
      errors.clientName = 'Please enter your name.';
    }
    if (websiteName.trim().length < 2) {
      errors.websiteName = 'Please enter your profile handle, name, or brand.';
    }
    if (resolvedWebsiteType.length < 2) {
      errors.websiteType = 'Please select or specify a Link-in-Bio type.';
    }
    if (ideaDescription.trim().length < 20) {
      errors.ideaDescription = 'Please describe your profile concept and links (minimum 20 characters).';
    }
    const cleanRefs = referenceWebsites.map((r) => r.trim()).filter(Boolean);
    for (const refUrl of cleanRefs) {
      try {
        const parsed = new URL(refUrl);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          errors.referenceWebsites = 'Reference links must start with https:// or http://.';
          break;
        }
      } catch {
        errors.referenceWebsites = 'Please enter valid URLs (e.g. https://example.com).';
        break;
      }
    }

    if (country.trim().length < 2) {
      errors.country = 'Please enter your country.';
    }
    if (contactInfo.trim().length < 3) {
      errors.contactInfo = 'Please provide your contact details.';
    } else if (
      contactMethod === 'Email' &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactInfo.trim())
    ) {
      errors.contactInfo = 'Please enter a valid email address.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError('Please review the highlighted fields below.');
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setSubmitError(null);

    try {
      const formData = new FormData();
      formData.append('clientName', clientName.trim());
      formData.append('websiteName', websiteName.trim());
      formData.append('websiteType', resolvedWebsiteType);
      formData.append('ideaDescription', ideaDescription.trim());
      formData.append('referenceWebsites', JSON.stringify(cleanRefs));
      formData.append('expectedBudget', resolvedBudget);
      formData.append('country', country.trim());
      formData.append('contactMethod', contactMethod);
      formData.append('contactInfo', contactInfo.trim());
      formData.append('paymentMethod', paymentMethod);

      for (const file of files) {
        formData.append('files', file);
      }

      const response = await submitCustomRequest(formData);
      setConfirmation(response);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        setSubmitError(err.message);
      } else {
        setSubmitError('Submission could not be completed. All entered information has been preserved.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const resetForNewRequest = () => {
    setConfirmation(null);
    setClientName('');
    setWebsiteName('');
    setWebsiteType('Personal Link-in-Bio Websites');
    setCustomWebsiteType('');
    setIdeaDescription('');
    setReferenceWebsites(['']);
    setFiles([]);
    setBudgetChoice('');
    setCustomBudget('');
    setCountry('');
    setContactMethod('Email');
    setContactInfo('');
    setPaymentMethod('Bank Transfer');
    setFieldErrors({});
    setSubmitError(null);
  };

  return (
    <div className="optical-refraction-field bg-white">
      <div className="mx-auto max-w-[920px] px-5 pt-10 pb-20 sm:px-8 sm:pt-14 sm:pb-24">
        <div className="border-b border-[#111115]/[0.07] pb-8">
          <p className="text-[13px] font-medium text-[#52525E]">
            {isDiningRequest ? 'UNIQO DINING · QR Menu Commission' : 'Custom Link-in-Bio Commission'}
          </p>
          <h1
            className="mt-2 font-display font-semibold tracking-[-0.03em] text-[#111115] leading-[1.08]"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)', textWrap: 'balance' }}
          >
            {isDiningRequest
              ? 'Request a UNIQO DINING QR code digital menu'
              : 'Commission a custom Link-in-Bio website'}
          </h1>
          <p className="mt-3 max-w-[58ch] text-[15px] leading-relaxed text-[#454552]">
            {isDiningRequest
              ? 'Share your restaurant or café name, menu categories, language preferences, and visual references for a custom QR code digital menu.'
              : 'Share your identity, primary links, aesthetic references, and preferred reply channel. Every custom Link-in-Bio or digital profile page is crafted from scratch for you alone.'}
          </p>
        </div>

        {!confirmation && ordersPaused ? (
          <div className="optical-glass-surface mt-10 rounded-2xl p-8 sm:p-10">
            <h2 className="font-display text-[22px] font-semibold text-[#111115]">
              {isDiningRequest
                ? 'UNIQO DINING commissions are temporarily paused'
                : 'Custom Link-in-Bio commissions are temporarily paused'}
            </h2>
            <p className="mt-2 max-w-[56ch] text-[15px] leading-relaxed text-[#454552]">
              The studio is currently focused on active client builds. You can still acquire an available One-of-One Limited Edition immediately or contact us directly to join the upcoming schedule.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/limited"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[#111115] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#27272F]"
              >
                Explore Limited Editions
              </Link>
              <Link
                to="/contact"
                className="optical-glass-button inline-flex min-h-[44px] items-center rounded-xl px-5 py-2.5 text-[13px] font-medium text-[#111115]"
              >
                Contact Studio
              </Link>
            </div>
          </div>
        ) : confirmation ? (
          <div
            role="status"
            className="optical-glass-surface mt-10 rounded-2xl p-8 sm:p-10"
          >
            <div className="flex items-start gap-3.5">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#111115]" />
              <div>
                <h2 className="font-display text-[24px] font-semibold text-[#111115]">
                  Custom profile brief received
                </h2>
                <p className="mt-2 text-[15px] leading-relaxed text-[#454552]">
                  {confirmation.message}
                </p>
                <div className="mt-5 flex flex-wrap gap-x-8 gap-y-2 border-t border-[#111115]/[0.07] pt-5 text-[13px] text-[#52525E]">
                  <span>
                    Reference:{' '}
                    <strong className="font-mono text-[#111115]">{confirmation.referenceId}</strong>
                  </span>
                  <span>
                    Attached files:{' '}
                    <strong className="tabular-nums text-[#111115]">
                      {confirmation.uploadedFilesCount}
                    </strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={resetForNewRequest}
                  className="optical-glass-button mt-6 inline-flex min-h-[42px] items-center rounded-xl px-4 py-2 text-[13px] font-medium text-[#111115] hover:text-black"
                >
                  Submit Another Brief
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-10 space-y-10">
            {submitError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-800"
              >
                {submitError}
              </div>
            )}

            <section className="space-y-6">
              <h2 className="font-display text-[18px] font-semibold text-[#111115]">
                {isDiningRequest ? '01. Venue Identity & QR Menu Scope' : '01. Profile Identity & Format'}
              </h2>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="custom-client-name" className="block text-[13px] font-medium text-[#111115]">
                    Your Name
                  </label>
                  <input
                    id="custom-client-name"
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Full name"
                    className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-4 py-3 text-[14px] text-[#111115] outline-none transition-colors focus:border-[#111115]"
                  />
                  {fieldErrors.clientName && (
                    <p className="mt-1.5 text-[12px] text-red-700">{fieldErrors.clientName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="custom-website-name" className="block text-[13px] font-medium text-[#111115]">
                    {isDiningRequest ? 'Restaurant or Café Name' : 'Profile Name or Handle'}
                  </label>
                  <input
                    id="custom-website-name"
                    type="text"
                    value={websiteName}
                    onChange={(e) => setWebsiteName(e.target.value)}
                    placeholder={
                      isDiningRequest
                        ? 'e.g. Maison Noir Café & Kitchen'
                        : 'e.g. @handle, personal name, or business name'
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-4 py-3 text-[14px] text-[#111115] outline-none transition-colors focus:border-[#111115]"
                  />
                  {fieldErrors.websiteName && (
                    <p className="mt-1.5 text-[12px] text-red-700">{fieldErrors.websiteName}</p>
                  )}
                </div>
              </div>

              <div>
                <span className="block text-[13px] font-medium text-[#111115]">
                  Service / Website Category
                </span>
                <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                  {PROFILE_TYPES.map((typeOption) => {
                    const selected = websiteType === typeOption;
                    return (
                      <button
                        key={typeOption}
                        type="button"
                        onClick={() => setWebsiteType(typeOption)}
                        aria-pressed={selected}
                        className={`min-h-[44px] rounded-xl px-3.5 py-2.5 text-left text-[13px] font-medium transition-colors ${
                          selected
                            ? 'bg-[#111115] text-white'
                            : 'optical-glass-button text-[#27272F] hover:text-black'
                        }`}
                      >
                        {typeOption}
                      </button>
                    );
                  })}
                </div>

                {websiteType === 'Other' && (
                  <div className="mt-3">
                    <label htmlFor="custom-website-type-other" className="sr-only">
                      Specify Link-in-Bio type
                    </label>
                    <input
                      id="custom-website-type-other"
                      type="text"
                      value={customWebsiteType}
                      onChange={(e) => setCustomWebsiteType(e.target.value)}
                      placeholder="Specify the Link-in-Bio or digital profile format you need"
                      className="w-full rounded-xl border border-[#111115]/30 bg-[#FAFAFB] px-4 py-2.5 text-[14px] text-[#111115] outline-none focus:border-[#111115]"
                    />
                  </div>
                )}

                {fieldErrors.websiteType && (
                  <p className="mt-1.5 text-[12px] text-red-700">{fieldErrors.websiteType}</p>
                )}
              </div>

              <div>
                <label htmlFor="custom-idea" className="block text-[13px] font-medium text-[#111115]">
                  {isDiningRequest
                    ? 'QR Menu Sections, Languages & Visual Style'
                    : 'Bio Concept, Links & Sections'}
                </label>
                <textarea
                  id="custom-idea"
                  rows={5}
                  value={ideaDescription}
                  onChange={(e) => setIdeaDescription(e.target.value)}
                  placeholder={
                    isDiningRequest
                      ? 'Describe your menu sections, languages (e.g. Arabic, French, English), number of dishes, and visual style for QR code table access…'
                      : 'Describe your bio text, social/external links to feature, primary actions (booking, press kit, direct contact), and preferred aesthetic…'
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-4 py-3 text-[14px] leading-relaxed text-[#111115] outline-none transition-colors focus:border-[#111115]"
                />
                {fieldErrors.ideaDescription && (
                  <p className="mt-1.5 text-[12px] text-red-700">{fieldErrors.ideaDescription}</p>
                )}
              </div>
            </section>

            <section className="space-y-6 border-t border-[#111115]/[0.07] pt-8">
              <h2 className="font-display text-[18px] font-semibold text-[#111115]">
                02. Inspiration Links &amp; Visual Assets
              </h2>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-[13px] font-medium text-[#111115]">
                    Social Profiles or Reference Links <span className="font-normal text-[#71717D]">(optional)</span>
                  </label>
                  {referenceWebsites.length < 5 && (
                    <button
                      type="button"
                      onClick={addRefUrlField}
                      className="inline-flex min-h-[36px] items-center gap-1 text-[13px] font-medium text-[#111115] hover:text-[#52525E]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add Link</span>
                    </button>
                  )}
                </div>

                <div className="mt-2 space-y-2.5">
                  {referenceWebsites.map((url, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="url"
                        aria-label={`Reference URL ${idx + 1}`}
                        value={url}
                        onChange={(e) => updateRefUrl(idx, e.target.value)}
                        placeholder="https://instagram.com/yourhandle or inspiration URL"
                        className="w-full rounded-xl border border-[#111115]/[0.12] bg-white px-4 py-2.5 text-[14px] text-[#111115] outline-none transition-colors focus:border-[#111115]"
                      />
                      {referenceWebsites.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeRefUrlField(idx)}
                          aria-label={`Remove reference link ${idx + 1}`}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#111115]/[0.1] text-[#52525E] hover:border-red-300 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {fieldErrors.referenceWebsites && (
                  <p className="mt-1.5 text-[12px] text-red-700">{fieldErrors.referenceWebsites}</p>
                )}
              </div>

              <div>
                <span className="block text-[13px] font-medium text-[#111115]">
                  Profile Photos, Logos, or Moodboards{' '}
                  <span className="font-normal text-[#71717D]">
                    (optional · PNG, JPG, WEBP, PDF · max 5 files, 5 MB each)
                  </span>
                </span>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleAddFiles(e.dataTransfer.files);
                  }}
                  className={`optical-glass-surface mt-2 rounded-2xl p-5 transition-transform ${
                    isDragging ? 'scale-[1.005]' : ''
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf"
                    onChange={(e) => {
                      handleAddFiles(e.target.files);
                      e.target.value = '';
                    }}
                    className="sr-only"
                    id="custom-file-upload"
                  />

                  <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F4F6] text-[#111115]">
                        <Upload className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-[14px] font-medium text-[#111115]">
                          Drop profile portraits, logos, or layout references here
                        </p>
                        <p className="text-[12px] text-[#71717D]">
                          Files are stored privately and never exposed publicly.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="optical-glass-button min-h-[40px] shrink-0 rounded-xl px-4 py-2 text-[13px] font-medium text-[#111115] hover:text-black"
                    >
                      Select Files
                    </button>
                  </div>

                  {files.length > 0 && (
                    <ul className="mt-4 divide-y divide-[#111115]/[0.06] rounded-xl border border-[#111115]/[0.08] bg-white">
                      {files.map((file, idx) => (
                        <li
                          key={`${file.name}-${file.size}`}
                          className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-[13px]"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <FileText className="h-4 w-4 shrink-0 text-[#111115]" aria-hidden="true" />
                            <span className="truncate font-medium text-[#111115]">{file.name}</span>
                            <span className="shrink-0 font-mono text-[12px] tabular-nums text-[#71717D]">
                              {formatBytes(file.size)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(idx)}
                            aria-label={`Remove ${file.name}`}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#52525E] hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {fieldErrors.files && (
                  <p className="mt-1.5 text-[12px] text-red-700">{fieldErrors.files}</p>
                )}
              </div>
            </section>

            <section className="space-y-6 border-t border-[#111115]/[0.07] pt-8">
              <h2 className="font-display text-[18px] font-semibold text-[#111115]">
                03. Scope, Contact &amp; Payment
              </h2>

              <div>
                <span className="block text-[13px] font-medium text-[#111115]">
                  Expected Budget <span className="font-normal text-[#71717D]">(optional)</span>
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {BUDGET_RANGES.map((range) => {
                    const selected = budgetChoice === range;
                    return (
                      <button
                        key={range}
                        type="button"
                        onClick={() => setBudgetChoice(selected ? '' : range)}
                        aria-pressed={selected}
                        className={`min-h-[40px] rounded-xl px-3.5 py-2 text-[13px] font-medium transition-colors ${
                          selected
                            ? 'bg-[#111115] text-white'
                            : 'optical-glass-button text-[#27272F] hover:text-black'
                        }`}
                      >
                        {range}
                      </button>
                    );
                  })}
                </div>

                {budgetChoice === 'Custom' && (
                  <div className="mt-3 max-w-sm">
                    <label htmlFor="custom-budget-input" className="sr-only">
                      Custom expected budget
                    </label>
                    <input
                      id="custom-budget-input"
                      type="text"
                      value={customBudget}
                      onChange={(e) => setCustomBudget(e.target.value)}
                      placeholder="Enter expected budget (e.g. $1,200 USD)"
                      className="w-full rounded-xl border border-[#111115]/30 bg-[#FAFAFB] px-4 py-2.5 text-[14px] text-[#111115] outline-none focus:border-[#111115]"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="custom-country" className="block text-[13px] font-medium text-[#111115]">
                    Country
                  </label>
                  <input
                    id="custom-country"
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="e.g. Morocco"
                    className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-4 py-3 text-[14px] text-[#111115] outline-none transition-colors focus:border-[#111115]"
                  />
                  {fieldErrors.country && (
                    <p className="mt-1.5 text-[12px] text-red-700">{fieldErrors.country}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="custom-contact-info" className="block text-[13px] font-medium text-[#111115]">
                    Contact Information ({contactMethod})
                  </label>
                  <input
                    id="custom-contact-info"
                    type={contactMethod === 'Email' ? 'email' : 'text'}
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    placeholder={contactPlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-4 py-3 text-[14px] text-[#111115] outline-none transition-colors focus:border-[#111115]"
                  />
                  {fieldErrors.contactInfo && (
                    <p className="mt-1.5 text-[12px] text-red-700">{fieldErrors.contactInfo}</p>
                  )}
                </div>
              </div>

              <div>
                <span className="block text-[13px] font-medium text-[#111115]">
                  Preferred Contact Method
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CONTACT_METHODS.map((method) => {
                    const selected = contactMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setContactMethod(method)}
                        aria-pressed={selected}
                        className={`min-h-[40px] rounded-xl px-3.5 py-2 text-[13px] font-medium transition-colors ${
                          selected
                            ? 'bg-[#111115] text-white'
                            : 'optical-glass-button text-[#27272F] hover:text-black'
                        }`}
                      >
                        {method}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-[13px] font-medium text-[#111115]">
                  Preferred Payment Method
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {PAYMENT_METHODS.map((pm) => {
                    const selected = paymentMethod === pm;
                    return (
                      <button
                        key={pm}
                        type="button"
                        onClick={() => setPaymentMethod(pm)}
                        aria-pressed={selected}
                        className={`min-h-[44px] rounded-xl px-3 py-2 text-[13px] font-medium transition-colors ${
                          selected
                            ? 'bg-[#111115] text-white'
                            : 'optical-glass-button text-[#27272F] hover:text-black'
                        }`}
                      >
                        {pm}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            <div className="flex flex-col items-start justify-between gap-4 border-t border-[#111115]/[0.07] pt-8 sm:flex-row sm:items-center">
              <p className="text-[13px] text-[#52525E]">
                All Link-in-Bio briefs and uploaded files remain strictly confidential.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#111115] px-7 py-3 text-[14px] font-medium text-white transition-colors hover:bg-[#27272F] disabled:opacity-60 sm:w-auto"
              >
                {submitting ? 'Submitting Brief…' : 'Submit Custom Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CustomRequestPage;
