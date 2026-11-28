import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, ExternalLink, Search, Trash2 } from 'lucide-react';
import {
  createAttachmentSignedUrl,
  deleteCustomerRequestAdmin,
  fetchCustomerRequestsAdmin,
  updateCustomerRequestAdmin,
} from '../../lib/adminApi';
import { isSafeExternalUrl } from '../../lib/assets';
import type { CustomerRequestRecord, RequestStatus, RequestType } from '../../types/studio';
import { AdminNoticeBanner, ConfirmDialog } from './AdminShared';

const STATUS_OPTIONS: RequestStatus[] = ['New', 'In Review', 'Approved', 'Completed', 'Archived'];

export const RequestsPanel: React.FC = () => {
  const [requests, setRequests] = useState<CustomerRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<'all' | RequestType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | RequestStatus>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CustomerRequestRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchCustomerRequestsAdmin();
      setRequests(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
        setNotesDraft(list[0].adminNotes);
      }
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to load customer requests.',
      });
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((r) => {
      if (typeFilter !== 'all' && r.requestType !== typeFilter) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.clientName.toLowerCase().includes(q) ||
        r.referenceId.toLowerCase().includes(q) ||
        (r.websiteName ?? '').toLowerCase().includes(q) ||
        (r.designName ?? '').toLowerCase().includes(q) ||
        (r.subject ?? '').toLowerCase().includes(q)
      );
    });
  }, [requests, typeFilter, statusFilter, search]);

  const activeRequest = useMemo(
    () => requests.find((r) => r.id === selectedId) ?? filtered[0] ?? null,
    [requests, filtered, selectedId]
  );

  const selectRequest = (req: CustomerRequestRecord) => {
    setSelectedId(req.id);
    setNotesDraft(req.adminNotes);
  };

  const handleStatusChange = async (req: CustomerRequestRecord, status: RequestStatus) => {
    try {
      await updateCustomerRequestAdmin(req.id, { status });
      setRequests((prev) => prev.map((item) => (item.id === req.id ? { ...item, status } : item)));
      setNotice({ type: 'success', message: `${req.referenceId} updated to ${status}.` });
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to update status.',
      });
    }
  };

  const handleSaveNotes = async () => {
    if (!activeRequest) return;
    setSavingNotes(true);
    try {
      await updateCustomerRequestAdmin(activeRequest.id, { adminNotes: notesDraft });
      setRequests((prev) =>
        prev.map((item) =>
          item.id === activeRequest.id ? { ...item, adminNotes: notesDraft } : item
        )
      );
      setNotice({ type: 'success', message: 'Studio notes saved.' });
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save notes.',
      });
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDownloadAttachment = async (storagePath: string) => {
    try {
      const signedUrl = await createAttachmentSignedUrl(storagePath);
      const anchor = document.createElement('a');
      anchor.href = signedUrl;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.click();
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to open private attachment.',
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCustomerRequestAdmin(deleteTarget.id);
      setDeleteTarget(null);
      if (selectedId === deleteTarget.id) setSelectedId(null);
      await loadRequests();
      setNotice({ type: 'success', message: 'Request record deleted.' });
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to delete request.',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#111115]/[0.07] pb-6">
        <h2 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#111115]">
          Custom Requests &amp; Orders
        </h2>
        <p className="mt-1 text-[14px] text-[#52525E]">
          Private inbox for bespoke commissions, One-of-One purchase acquisitions, and direct client inquiries.
        </p>
      </div>

      {notice && (
        <AdminNoticeBanner
          type={notice.type}
          message={notice.message}
          onDismiss={() => setNotice(null)}
        />
      )}

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717D]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client name, ref ID, website…"
            className="w-full rounded-xl border border-[#111115]/[0.12] bg-white py-2.5 pl-10 pr-4 text-[13px] outline-none focus:border-[#6D28D9]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by request type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | RequestType)}
            className="min-h-[38px] rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-1.5 text-[12px] font-medium"
          >
            <option value="all">All Types</option>
            <option value="custom">Custom Briefs</option>
            <option value="purchase">Limited Purchases</option>
            <option value="inquiry">Direct Inquiries</option>
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | RequestStatus)}
            className="min-h-[38px] rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-1.5 text-[12px] font-medium"
          >
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="skeleton-shimmer h-64 rounded-2xl lg:col-span-5" />
          <div className="skeleton-shimmer h-64 rounded-2xl lg:col-span-7" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="optical-glass-surface rounded-2xl p-10 text-center text-[14px] text-[#52525E]">
          No client requests found matching your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Request List */}
          <div className="space-y-2.5 lg:col-span-5">
            {filtered.map((req) => {
              const active = activeRequest?.id === req.id;
              return (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => selectRequest(req)}
                  className={`w-full rounded-2xl p-4 text-left transition-colors ${
                    active
                      ? 'border border-[#6D28D9]/40 bg-[#F5F3FF]'
                      : 'optical-glass-surface hover:border-[#6D28D9]/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono text-[#5B21B6]">{req.referenceId}</span>
                    <span className="font-medium text-[#52525E]">{req.status}</span>
                  </div>
                  <p className="mt-1 font-display text-[16px] font-semibold text-[#111115]">
                    {req.clientName}
                  </p>
                  <p className="mt-0.5 truncate text-[13px] text-[#52525E]">
                    {req.requestType === 'custom'
                      ? `${req.websiteName || 'Custom Build'} · ${req.websiteType || ''}`
                      : req.requestType === 'purchase'
                        ? `One-of-One Purchase: ${req.designName || 'Edition'}`
                        : req.subject || 'Direct Studio Inquiry'}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Detail Inspector */}
          {activeRequest && (
            <div className="optical-glass-surface space-y-5 rounded-2xl p-6 lg:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#111115]/[0.07] pb-4">
                <div>
                  <p className="font-mono text-[12px] text-[#6D28D9]">
                    {activeRequest.referenceId} · {activeRequest.requestType.toUpperCase()}
                  </p>
                  <h3 className="mt-1 font-display text-[22px] font-semibold text-[#111115]">
                    {activeRequest.clientName}
                  </h3>
                  <p className="mt-0.5 text-[12px] text-[#71717D]">
                    {new Date(activeRequest.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label="Update request status"
                    value={activeRequest.status}
                    onChange={(e) =>
                      handleStatusChange(activeRequest, e.target.value as RequestStatus)
                    }
                    className="min-h-[38px] rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-1.5 text-[13px] font-medium outline-none focus:border-[#6D28D9]"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(activeRequest)}
                    aria-label="Delete request"
                    className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-[#111115]/[0.1] text-[#52525E] hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <dl className="grid grid-cols-1 gap-4 text-[13px] sm:grid-cols-2">
                <div>
                  <dt className="text-[#71717D]">Contact ({activeRequest.contactMethod})</dt>
                  <dd className="mt-0.5 font-medium text-[#111115] break-all">
                    {activeRequest.contactInfo}
                  </dd>
                </div>
                {activeRequest.country && (
                  <div>
                    <dt className="text-[#71717D]">Country</dt>
                    <dd className="mt-0.5 font-medium text-[#111115]">{activeRequest.country}</dd>
                  </div>
                )}
                {activeRequest.paymentMethod && (
                  <div>
                    <dt className="text-[#71717D]">Preferred Payment</dt>
                    <dd className="mt-0.5 font-medium text-[#111115]">
                      {activeRequest.paymentMethod}
                    </dd>
                  </div>
                )}
                {activeRequest.expectedBudget && (
                  <div>
                    <dt className="text-[#71717D]">Expected Budget</dt>
                    <dd className="mt-0.5 font-medium text-[#111115]">
                      {activeRequest.expectedBudget}
                    </dd>
                  </div>
                )}
                {activeRequest.websiteName && (
                  <div>
                    <dt className="text-[#71717D]">Website Name</dt>
                    <dd className="mt-0.5 font-medium text-[#111115]">
                      {activeRequest.websiteName}
                    </dd>
                  </div>
                )}
                {activeRequest.websiteType && (
                  <div>
                    <dt className="text-[#71717D]">Website Type</dt>
                    <dd className="mt-0.5 font-medium text-[#111115]">
                      {activeRequest.websiteType}
                    </dd>
                  </div>
                )}
                {activeRequest.designName && (
                  <div>
                    <dt className="text-[#71717D]">Limited Edition</dt>
                    <dd className="mt-0.5 font-medium text-[#111115]">
                      {activeRequest.designName}
                    </dd>
                  </div>
                )}
                {activeRequest.subject && (
                  <div>
                    <dt className="text-[#71717D]">Subject</dt>
                    <dd className="mt-0.5 font-medium text-[#111115]">{activeRequest.subject}</dd>
                  </div>
                )}
              </dl>

              {(activeRequest.ideaDescription || activeRequest.message) && (
                <div className="rounded-xl border border-[#111115]/[0.07] bg-white p-4">
                  <p className="text-[12px] font-medium text-[#71717D]">Client Description / Notes</p>
                  <p className="mt-1.5 whitespace-pre-wrap text-[14px] leading-relaxed text-[#111115]">
                    {activeRequest.ideaDescription || activeRequest.message}
                  </p>
                </div>
              )}

              {activeRequest.referenceWebsites.length > 0 && (
                <div>
                  <p className="text-[12px] font-medium text-[#71717D]">Reference Links</p>
                  <ul className="mt-1.5 space-y-1.5">
                    {activeRequest.referenceWebsites.map((url) =>
                      isSafeExternalUrl(url) ? (
                        <li key={url}>
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5B21B6] hover:underline break-all"
                          >
                            <span>{url}</span>
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                          </a>
                        </li>
                      ) : null
                    )}
                  </ul>
                </div>
              )}

              {activeRequest.attachments.length > 0 && (
                <div>
                  <p className="text-[12px] font-medium text-[#71717D]">
                    Private Client Attachments
                  </p>
                  <ul className="mt-2 space-y-2">
                    {activeRequest.attachments.map((file) => (
                      <li
                        key={file.storagePath}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#111115]/[0.08] bg-white px-3.5 py-2.5 text-[13px]"
                      >
                        <span className="truncate font-medium text-[#111115]">
                          {file.originalName}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDownloadAttachment(file.storagePath)}
                          className="optical-glass-button inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg px-3 py-1 text-[12px] font-medium text-[#5B21B6]"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Open</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="border-t border-[#111115]/[0.07] pt-4">
                <label className="block text-[12px] font-medium text-[#111115]">
                  Internal Studio Notes
                </label>
                <textarea
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Private notes about client follow-up or project status…"
                  className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[13px] outline-none focus:border-[#6D28D9]"
                />
                <button
                  type="button"
                  disabled={savingNotes}
                  onClick={handleSaveNotes}
                  className="optical-glass-button mt-2.5 min-h-[38px] rounded-xl px-4 py-1.5 text-[12px] font-medium text-[#111115] hover:text-[#4C1D95] disabled:opacity-60"
                >
                  {savingNotes ? 'Saving Notes…' : 'Save Internal Notes'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete request ${deleteTarget?.referenceId ?? ''}?`}
        description="This permanently removes this customer request record from Supabase."
        busy={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
