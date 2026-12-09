import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import { InteractivePreviewFrame } from '../components/InteractivePreviewFrame';
import { ApiError, fetchDesignBySlug, formatPrice, submitPurchaseRequest } from '../lib/api';
import { Link } from '../lib/router';
import {
  isDiningCategory,
  normalizeLimitedCategory,
  type ContactMethod,
  type DesignEdition,
  type PaymentMethod,
  type PurchaseRequestResponse,
} from '../types/studio';

interface DesignDetailPageProps {
  slug: string;
}

const CONTACT_METHODS: ContactMethod[] = ['Email', 'Phone', 'WhatsApp', 'Telegram', 'Other'];
const PAYMENT_METHODS: PaymentMethod[] = [
  'Bank Transfer',
  'Card / Stripe',
  'Cryptocurrency',
  'Other',
];

export const DesignDetailPage: React.FC<DesignDetailPageProps> = ({ slug }) => {
  const [design, setDesign] = useState<DesignEdition | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [purchaseOpen, setPurchaseOpen] = useState(false);
  const [clientName, setClientName] = useState('');
  const [country, setCountry] = useState('');
  const [contactMethod, setContactMethod] = useState<ContactMethod>('Email');
  const [contactInfo, setContactInfo] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Bank Transfer');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<PurchaseRequestResponse | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchDesignBySlug(slug)
      .then((item) => {
        if (!active) return;
        setDesign(item);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load this profile edition.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const contactPlaceholder =
    contactMethod === 'Email'
      ? 'name@domain.com'
      : contactMethod === 'Telegram'
        ? '@username'
        : contactMethod === 'Other'
          ? 'Specify channel and handle'
          : '+212 700 000 000';

  const handlePurchaseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!design || design.status === 'Sold') return;

    const localErrors: Record<string, string> = {};
    if (clientName.trim().length < 2) localErrors.clientName = 'Please enter your full name.';
    if (country.trim().length < 2) localErrors.country = 'Please enter your country.';
    if (contactInfo.trim().length < 3) {
      localErrors.contactInfo = 'Please provide your contact details.';
    } else if (contactMethod === 'Email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactInfo.trim())) {
      localErrors.contactInfo = 'Please enter a valid email address.';
    }

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      setSubmitError('Please fix the highlighted fields below.');
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setSubmitError(null);

    try {
      const response = await submitPurchaseRequest({
        designId: design.id,
        clientName: clientName.trim(),
        country: country.trim(),
        contactMethod,
        contactInfo: contactInfo.trim(),
        paymentMethod,
        notes: notes.trim() || undefined,
      });

      setConfirmation(response);
      setDesign((prev) =>
        prev
          ? {
              ...prev,
              status: 'Sold',
              soldAt: new Date().toISOString(),
            }
          : prev
      );
      setPurchaseOpen(false);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        setSubmitError(err.message);
        if (err.status === 409) {
          setDesign((prev) => (prev ? { ...prev, status: 'Sold' } : prev));
        }
      } else {
        setSubmitError('Unable to submit purchase request. Your details were preserved.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1200px] px-5 pt-8 pb-20 sm:px-8 sm:pt-12">
        <div className="skeleton-shimmer h-10 w-36 rounded-xl" />
        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="space-y-3 lg:col-span-8">
            <div className="skeleton-shimmer h-[540px] w-full rounded-2xl sm:h-[600px]" />
            <div className="skeleton-shimmer h-4 w-80 max-w-full rounded" />
          </div>
          <div className="optical-glass-surface space-y-4 rounded-2xl p-6 sm:p-7 lg:col-span-4">
            <div className="flex justify-between">
              <div className="skeleton-shimmer h-4 w-36 rounded" />
              <div className="skeleton-shimmer h-4 w-16 rounded" />
            </div>
            <div className="skeleton-shimmer h-9 w-56 rounded" />
            <div className="skeleton-shimmer h-20 w-full rounded" />
            <div className="skeleton-shimmer h-14 w-full rounded" />
            <div className="skeleton-shimmer h-24 w-full rounded" />
            <div className="skeleton-shimmer h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !design) {
    return (
      <div className="mx-auto max-w-[760px] px-5 py-20 text-center sm:px-8">
        <h1 className="font-display text-2xl font-semibold text-[#111115]">
          {error || 'Profile edition not found'}
        </h1>
        <p className="mt-2 text-[15px] text-[#52525E]">
          The requested edition could not be located in the UNIQO catalog.
        </p>
        <Link
          to="/limited"
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#111115] px-5 py-2.5 text-[14px] font-medium text-white hover:bg-[#27272F]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Limited Editions</span>
        </Link>
      </div>
    );
  }

  const isSold = design.status === 'Sold';
  const isDining = isDiningCategory(design.category);
  const categoryLabel = normalizeLimitedCategory(design.category);

  return (
    <div className="optical-refraction-field bg-white">
      <div className="mx-auto max-w-[1200px] px-5 pt-8 pb-20 sm:px-8 sm:pt-12 sm:pb-24">
        <Link
          to={isDining ? '/dining' : '/limited'}
          className="optical-glass-button inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-1.5 text-[13px] font-medium text-[#27272F] hover:text-black"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{isDining ? 'Back to UNIQO Dining' : 'Back to Limited'}</span>
        </Link>

        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <InteractivePreviewFrame design={design} />
          </div>

          <aside className="optical-glass-surface rounded-2xl p-6 sm:p-7 lg:col-span-4">
            <div className="flex items-center justify-between gap-3 text-[13px]">
              <span className="font-mono tabular-nums text-[#71717D]">
                Edition No. {design.editionNumber} · {categoryLabel}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 font-medium ${
                  isSold ? 'text-[#71717D]' : 'text-[#111115]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rotate-45 ${
                    isSold ? 'bg-[#A1A1AA]' : 'bg-[#111115]'
                  }`}
                />
                {design.status}
              </span>
            </div>

            <h1 className="mt-3 font-display text-[30px] font-semibold tracking-[-0.025em] text-[#111115] leading-tight">
              {design.name}
            </h1>

            <p className="mt-3 text-[15px] leading-relaxed text-[#454552]">
              {design.fullDescription}
            </p>

            <div className="mt-6 flex items-baseline justify-between border-y border-[#111115]/[0.07] py-4">
              <span className="text-[13px] text-[#52525E]">One-of-One Price</span>
              <span className="font-display text-[26px] font-semibold tabular-nums text-[#111115]">
                {formatPrice(design.price)}
              </span>
            </div>

            <div className="mt-5">
              <h2 className="text-[13px] font-semibold text-[#111115]">Included with ownership</h2>
              <ul className="mt-2.5 space-y-2 text-[13px] leading-relaxed text-[#52525E]">
                {design.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#111115]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {confirmation && (
              <div
                role="status"
                className="mt-6 rounded-xl border border-[#111115]/15 bg-[#F4F4F6] p-4 text-[13px] text-[#111115]"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#111115]" />
                  <div>
                    <p className="font-semibold">Acquisition confirmed</p>
                    <p className="mt-1 leading-relaxed text-[#3F3F46]">{confirmation.message}</p>
                    <p className="mt-2 font-mono text-[12px] text-[#111115]">
                      Reference: {confirmation.referenceId}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6">
              {isSold ? (
                <div className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#111115]/[0.1] bg-white/60 px-4 py-3 text-[14px] font-medium text-[#52525E]">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>Sold — No Longer Purchasable</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setPurchaseOpen((prev) => !prev)}
                  aria-expanded={purchaseOpen}
                  className="flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#111115] px-5 py-3 text-[14px] font-medium text-white transition-colors duration-200 hover:bg-[#27272F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111115]"
                >
                  {purchaseOpen ? 'Hide Purchase Form' : 'Request Purchase'}
                </button>
              )}
            </div>

            {!isSold && purchaseOpen && (
              <form
                onSubmit={handlePurchaseSubmit}
                noValidate
                className="mt-6 space-y-4 border-t border-[#111115]/[0.08] pt-6"
              >
                <p className="text-[13px] leading-relaxed text-[#52525E]">
                  Submitting confirms your One-of-One acquisition request and immediately locks this Link-in-Bio edition so it can never be sold to another client.
                </p>

                {submitError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] text-red-800"
                  >
                    {submitError}
                  </div>
                )}

                <div>
                  <label htmlFor="purchase-name" className="block text-[13px] font-medium text-[#111115]">
                    Your Name
                  </label>
                  <input
                    id="purchase-name"
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Full name"
                    className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white/90 px-3.5 py-2.5 text-[14px] text-[#111115] outline-none transition-colors focus:border-[#111115]"
                  />
                  {fieldErrors.clientName && (
                    <p className="mt-1 text-[12px] text-red-700">{fieldErrors.clientName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="purchase-country" className="block text-[13px] font-medium text-[#111115]">
                    Country
                  </label>
                  <input
                    id="purchase-country"
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="e.g. Morocco"
                    className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white/90 px-3.5 py-2.5 text-[14px] text-[#111115] outline-none transition-colors focus:border-[#111115]"
                  />
                  {fieldErrors.country && (
                    <p className="mt-1 text-[12px] text-red-700">{fieldErrors.country}</p>
                  )}
                </div>

                <div>
                  <span className="block text-[13px] font-medium text-[#111115]">
                    Preferred Contact Method
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {CONTACT_METHODS.map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setContactMethod(method)}
                        aria-pressed={contactMethod === method}
                        className={`min-h-[36px] rounded-xl px-3 py-1.5 text-[12px] font-medium transition-colors ${
                          contactMethod === method
                            ? 'bg-[#111115] text-white'
                            : 'optical-glass-button text-[#454552]'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="purchase-contact" className="block text-[13px] font-medium text-[#111115]">
                    Contact Information ({contactMethod})
                  </label>
                  <input
                    id="purchase-contact"
                    type={contactMethod === 'Email' ? 'email' : 'text'}
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    placeholder={contactPlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white/90 px-3.5 py-2.5 text-[14px] text-[#111115] outline-none transition-colors focus:border-[#111115]"
                  />
                  {fieldErrors.contactInfo && (
                    <p className="mt-1 text-[12px] text-red-700">{fieldErrors.contactInfo}</p>
                  )}
                </div>

                <div>
                  <span className="block text-[13px] font-medium text-[#111115]">
                    Preferred Payment Method
                  </span>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                    {PAYMENT_METHODS.map((pm) => (
                      <button
                        key={pm}
                        type="button"
                        onClick={() => setPaymentMethod(pm)}
                        aria-pressed={paymentMethod === pm}
                        className={`min-h-[38px] rounded-xl px-2.5 py-1.5 text-[12px] font-medium transition-colors ${
                          paymentMethod === pm
                            ? 'bg-[#111115] text-white'
                            : 'optical-glass-button text-[#454552]'
                        }`}
                      >
                        {pm}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="purchase-notes" className="block text-[13px] font-medium text-[#111115]">
                    Profile &amp; Links Notes <span className="font-normal text-[#71717D]">(optional)</span>
                  </label>
                  <textarea
                    id="purchase-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Social handles, link priorities, or domain handle notes"
                    className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white/90 px-3.5 py-2 text-[14px] text-[#111115] outline-none transition-colors focus:border-[#111115]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#111115] px-5 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#27272F] disabled:opacity-60"
                >
                  {submitting ? 'Confirming Acquisition…' : `Confirm One-of-One Request (${formatPrice(design.price)})`}
                </button>
              </form>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default DesignDetailPage;
