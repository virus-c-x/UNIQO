import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Github, Instagram, MessageCircle } from 'lucide-react';
import { ApiError, submitInquiry } from '../lib/api';
import { isSafeExternalUrl } from '../lib/assets';
import { Link } from '../lib/router';
import { useSettings } from '../lib/settingsContext';
import type { ContactMethod, InquiryResponse } from '../types/studio';

const CONTACT_METHODS: ContactMethod[] = ['Email', 'Phone', 'WhatsApp', 'Telegram', 'Other'];

export const ContactPage: React.FC = () => {
  const { settings } = useSettings();
  const [name, setName] = useState('');
  const [contactMethod, setContactMethod] = useState<ContactMethod>('Email');
  const [contactInfo, setContactInfo] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<InquiryResponse | null>(null);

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

    if (name.trim().length < 2) errors.name = 'Please enter your name.';
    if (contactInfo.trim().length < 3) {
      errors.contactInfo = 'Please provide your contact details.';
    } else if (
      contactMethod === 'Email' &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactInfo.trim())
    ) {
      errors.contactInfo = 'Please enter a valid email address.';
    }
    if (subject.trim().length < 3) errors.subject = 'Please add a short subject.';
    if (message.trim().length < 10) errors.message = 'Please enter a message (min 10 characters).';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError('Please review the highlighted fields.');
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setSubmitError(null);

    try {
      const response = await submitInquiry({
        name: name.trim(),
        contactMethod,
        contactInfo: contactInfo.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setConfirmation(response);
      setName('');
      setContactInfo('');
      setSubject('');
      setMessage('');
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        setSubmitError(err.message);
      } else {
        setSubmitError('Unable to send message right now. Your input has been preserved.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="optical-refraction-field bg-white">
      <div className="mx-auto max-w-[1040px] px-5 pt-10 pb-20 sm:px-8 sm:pt-14 sm:pb-24">
        <div className="border-b border-[#111115]/[0.07] pb-8">
          <p className="text-[13px] font-medium text-[#52525E]">Contact</p>
          <h1
            className="mt-2 font-display font-semibold tracking-[-0.03em] text-[#111115] leading-[1.08]"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)', textWrap: 'balance' }}
          >
            {settings.contactHeadline}
          </h1>
          <p className="mt-3 max-w-[54ch] text-[15px] leading-relaxed text-[#454552]">
            {settings.contactIntro}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="optical-glass-surface rounded-2xl p-6">
              <h2 className="font-display text-[18px] font-semibold text-[#111115]">
                Direct Channels
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[#52525E]">
                Reach UNIQO directly via messaging, explore studio code, or start a custom Link-in-Bio commission.
              </p>

              <div className="mt-5 space-y-3 border-t border-[#111115]/[0.07] pt-5">
                {isSafeExternalUrl(settings.whatsappUrl) && (
                  <a
                    href={settings.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="optical-glass-button flex items-center justify-between rounded-xl px-4 py-3 text-[14px] text-[#111115] transition-colors hover:text-black"
                  >
                    <span className="flex items-center gap-3">
                      <MessageCircle className="h-4 w-4 text-[#111115]" aria-hidden="true" />
                      <span>
                        <span className="block text-[11px] text-[#71717D]">WhatsApp</span>
                        <span className="font-medium">{settings.whatsappDisplay}</span>
                      </span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[#71717D]" aria-hidden="true" />
                  </a>
                )}

                {isSafeExternalUrl(settings.instagramUrl) && (
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="optical-glass-button flex items-center justify-between rounded-xl px-4 py-3 text-[14px] text-[#111115] transition-colors hover:text-black"
                  >
                    <span className="flex items-center gap-3">
                      <Instagram className="h-4 w-4 text-[#111115]" aria-hidden="true" />
                      <span>
                        <span className="block text-[11px] text-[#71717D]">Instagram</span>
                        <span className="font-medium">{settings.instagramHandle}</span>
                      </span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[#71717D]" aria-hidden="true" />
                  </a>
                )}

                {isSafeExternalUrl(settings.githubUrl) && (
                  <a
                    href={settings.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="optical-glass-button flex items-center justify-between rounded-xl px-4 py-3 text-[14px] text-[#111115] transition-colors hover:text-black"
                  >
                    <span className="flex items-center gap-3">
                      <Github className="h-4 w-4 text-[#111115]" aria-hidden="true" />
                      <span>
                        <span className="block text-[11px] text-[#71717D]">GitHub</span>
                        <span className="font-medium">virus-c-x/VIRUS-</span>
                      </span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[#71717D]" aria-hidden="true" />
                  </a>
                )}
              </div>

              <div className="mt-6 space-y-4 border-t border-[#111115]/[0.07] pt-5 text-[14px]">
                <div>
                  <p className="text-[12px] text-[#71717D]">Custom Link-in-Bio Commissions</p>
                  <Link
                    to="/custom"
                    className="mt-1 inline-flex items-center gap-1 font-medium text-[#111115] hover:text-[#52525E]"
                  >
                    <span>Open Custom Link-in-Bio Brief</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>

                <div>
                  <p className="text-[12px] text-[#71717D]">Ready-Made Profile Editions</p>
                  <Link
                    to="/limited"
                    className="mt-1 inline-flex items-center gap-1 font-medium text-[#111115] hover:text-[#52525E]"
                  >
                    <span>Browse Limited Collection</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {confirmation ? (
              <div role="status" className="optical-glass-surface rounded-2xl p-8">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#111115]" />
                  <div>
                    <h2 className="font-display text-[20px] font-semibold text-[#111115]">
                      Message received
                    </h2>
                    <p className="mt-1.5 text-[14px] text-[#454552]">{confirmation.message}</p>
                    <p className="mt-3 font-mono text-[12px] text-[#111115]">
                      Reference: {confirmation.referenceId}
                    </p>
                    <button
                      type="button"
                      onClick={() => setConfirmation(null)}
                      className="optical-glass-button mt-5 min-h-[40px] rounded-xl px-4 py-2 text-[13px] font-medium text-[#111115]"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="optical-glass-surface space-y-5 rounded-2xl p-6 sm:p-8"
              >
                <h2 className="font-display text-[20px] font-semibold text-[#111115]">
                  Direct Inquiry
                </h2>

                {submitError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-[13px] text-red-800"
                  >
                    {submitError}
                  </div>
                )}

                <div>
                  <label htmlFor="contact-name" className="block text-[13px] font-medium text-[#111115]">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white/90 px-4 py-3 text-[14px] text-[#111115] outline-none focus:border-[#111115]"
                  />
                  {fieldErrors.name && (
                    <p className="mt-1.5 text-[12px] text-red-700">{fieldErrors.name}</p>
                  )}
                </div>

                <div>
                  <span className="block text-[13px] font-medium text-[#111115]">
                    Preferred Reply Method
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {CONTACT_METHODS.map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setContactMethod(method)}
                        aria-pressed={contactMethod === method}
                        className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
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
                  <label htmlFor="contact-info" className="block text-[13px] font-medium text-[#111115]">
                    Your {contactMethod} Details
                  </label>
                  <input
                    id="contact-info"
                    type={contactMethod === 'Email' ? 'email' : 'text'}
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    placeholder={contactPlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white/90 px-4 py-3 text-[14px] text-[#111115] outline-none focus:border-[#111115]"
                  />
                  {fieldErrors.contactInfo && (
                    <p className="mt-1.5 text-[12px] text-red-700">{fieldErrors.contactInfo}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-[13px] font-medium text-[#111115]">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Profile edition question or custom link page"
                    className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white/90 px-4 py-3 text-[14px] text-[#111115] outline-none focus:border-[#111115]"
                  />
                  {fieldErrors.subject && (
                    <p className="mt-1.5 text-[12px] text-red-700">{fieldErrors.subject}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-[13px] font-medium text-[#111115]">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="How can UNIQO assist with your Link-in-Bio or digital profile?"
                    className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white/90 px-4 py-3 text-[14px] text-[#111115] outline-none focus:border-[#111115]"
                  />
                  {fieldErrors.message && (
                    <p className="mt-1.5 text-[12px] text-red-700">{fieldErrors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#111115] px-6 py-3 text-[14px] font-medium text-white transition-colors hover:bg-[#27272F] disabled:opacity-60"
                >
                  {submitting ? 'Sending…' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
