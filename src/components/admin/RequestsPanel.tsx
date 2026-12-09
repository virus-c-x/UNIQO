import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, ExternalLink, Search, Trash2 } from 'lucide-react';
import {
  createAttachmentSignedUrl,
  deleteCustomerRequestAdmin,
  fetchCustomerRequestsAdmin,
  updateCustomerRequestAdmin,
} from '../../lib/adminApi';
import { isSafeExternalUrl } from '../../lib/assets';
import { downloadCsvFile } from '../../lib/csvExport';
import type { CustomerRequestRecord, RequestStatus, RequestType } from '../../types/studio';
import { AdminNoticeBanner, ConfirmDialog } from './AdminShared';

const STATUS_OPTIONS: RequestStatus[] = ['New', 'In Review', 'Approved', 'Completed', 'Archived'];

type RequestsFilterType = 'all' | RequestType | 'dining';

function isDiningRequest(r: CustomerRequestRecord): boolean {
  return (r.websiteType ?? '').startsWith('UNIQO DINING');
}

function getSafeReplyAction(
  contactMethod: string,
  contactInfo: string
): { label: string; href: string } | null {
  const trimmed = contactInfo.trim();
  if (!trimmed) return null;

  if (contactMethod === 'Email') {
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return { label: 'Reply via Email', href: `mailto:${trimmed}` };
    }
    return null;
  }

  if (contactMethod === 'WhatsApp' || contactMethod === 'Phone') {
    const digits = trimmed.replace(/\D/g, '');
    if (digits.length >= 7) {
      return { label: 'Open WhatsApp', href: `https://wa.me/${digits}` };
    }
  }

  return null;
}

export const RequestsPanel: React.FC = () => {
  const [requests, setRequests] = useState<CustomerRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<RequestsFilterType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | RequestStatus>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkStatusBusy, setBulkStatusBusy] = useState(false);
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
      if (typeFilter === 'dining') {
        if (!isDiningRequest(r)) return false;
      } else if (typeFilter !== 'all' && r.requestType !== typeFilter) {
        return false;
      }
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.clientName.toLowerCase().includes(q) ||
        r.referenceId.toLowerCase().includes(q) ||
        (r.websiteName ?? '').toLowerCase().includes(q) ||
        (r.websiteType ?? '').toLowerCase().includes(q) ||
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

  const toggleSelectId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkStatus = async (status: RequestStatus) => {
    if (selectedIds.length === 0) return;
    setBulkStatusBusy(true);
    try {
      await Promise.all(selectedIds.map((id) => updateCustomerRequestAdmin(id, { status })));
      setRequests((prev) =>
        prev.map((item) => (selectedIds.includes(item.id) ? { ...item, status } : item))
      );
      setNotice({
        type: 'success',
        message: `Updated ${selectedIds.length} request(s) to ${status}.`,
      });
      setSelectedIds([]);
    } catch (err: unknown) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to apply bulk status update.',
      });
    } finally {
      setBulkStatusBusy(false);
    }
  };

  const handleExportCsv = () => {
    const rowsToExport =
      selectedIds.length > 0 ? filtered.filter((r) => selectedIds.includes(r.id)) : filtered;
    downloadCsvFile(
      `uniqo-requests-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Reference ID',
        'Type',
        'Division',
        'Status',
        'Client Name',
        'Project / Venue',
        'Contact Method',
        'Contact Info',
        'Country',
        'Budget',
        'Created At',
      ],
      rowsToExport.map((r) => [
        r.referenceId,
        r.requestType,
        isDiningRequest(r) ? 'UNIQO DINING' : 'UNIQO Link-in-Bio',
        r.status,
        r.clientName,
        r.websiteName || r.designName || r.subject || '',
        r.contactMethod,
        r.contactInfo,
        r.country ?? '',
        r.expectedBudget ?? '',
        r.createdAt,
      ])
    );
    setNotice({
      type: 'success',
      message: `Exported ${rowsToExport.length} request(s) to CSV.`,
    });
  };

  const activeReplyAction = activeRequest
    ? getSafeReplyAction(activeRequest.contactMethod, activeRequest.contactInfo)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-[#111115]/[0.07] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-[22px] font-semibold tracking-[-0.02em] text-[#111115]">
            Custom Requests &amp; Orders
          </h2>
          <p className="mt-1 text-[14px] text-[#52525E]">
            Private inbox for bespoke Link-in-Bio briefs, UNIQO DINING venue deployments, One-of-One purchases, and direct inquiries.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={filtered.length === 0}
          className="optical-glass-button inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2 text-[13px] font-medium text-[#111115] disabled:opacity-50"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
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
            placeholder="Search client name, ref ID, venue, website…"
            className="w-full rounded-xl border border-[#111115]/[0.12] bg-white py-2.5 pl-10 pr-4 text-[13px] outline-none focus:border-[#111115]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by request type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as RequestsFilterType)}
            className="min-h-[38px] rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-1.5 text-[12px] font-medium"
          >
            <option value="all">All Types</option>
            <option value="custom">Custom Briefs</option>
            <option value="dining">UNIQO DINING Venues</option>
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

      {filtered.length > 0 && (
        <div className="optical-glass-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-[12px]">
          <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-[#111115]">
            <input
              type="checkbox"
              checked={selectedIds.length > 0 && selectedIds.length === filtered.length}
              onChange={(e) =>
                setSelectedIds(e.target.checked ? filtered.map((r) => r.id) : [])
              }
              className="h-4 w-4 accent-[#111115]"
            />
            <span>
              {selectedIds.length > 0
                ? `${selectedIds.length} selected`
                : `Select all (${filtered.length})`}
            </span>
          </label>

          {selectedIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {(['In Review', 'Approved', 'Completed', 'Archived'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  disabled={bulkStatusBusy}
                  onClick={() => void handleBulkStatus(st)}
                  className="optical-glass-button min-h-[32px] rounded-lg px-2.5 py-1 text-[11px] font-medium text-[#111115] disabled:opacity-50"
                >
                  Mark {st}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="px-2 py-1 text-[11px] font-medium text-[#52525E] hover:text-[#111115]"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      )}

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
              const isChecked = selectedIds.includes(req.id);
              const dining = isDiningRequest(req);
              return (
                <div
                  key={req.id}
                  className={`flex items-start gap-3 rounded-2xl p-4 transition-colors ${
                    active
                      ? 'border border-[#111115]/35 bg-[#F4F4F6]'
                      : 'optical-glass-surface hover:border-[#111115]/25'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleSelectId(req.id)}
                    aria-label={`Select ${req.referenceId}`}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#111115]"
                  />
                  <button
                    type="button"
                    onClick={() => selectRequest(req)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono text-[#111115]">{req.referenceId}</span>
                      <span className="font-medium text-[#52525E]">{req.status}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <p className="truncate font-display text-[16px] font-semibold text-[#111115]">
                        {req.clientName}
                      </p>
                      {dining && (
                        <span className="shrink-0 rounded-md border border-[#111115]/[0.12] bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#111115]">
                          DINING
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-[13px] text-[#52525E]">
                      {req.requestType === 'custom'
                        ? `${req.websiteName || 'Custom Build'} · ${req.websiteType || ''}`
                        : req.requestType === 'purchase'
                          ? `One-of-One Purchase: ${req.designName || 'Edition'}`
                          : req.subject || 'Direct Studio Inquiry'}
                    </p>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Detail Inspector */}
          {activeRequest && (
            <div className="optical-glass-surface space-y-5 rounded-2xl p-6 lg:col-span-7">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#111115]/[0.07] pb-4">
                <div>
                  <p className="font-mono text-[12px] text-[#52525E]">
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
                    className="min-h-[38px] rounded-xl border border-[#111115]/[0.12] bg-white px-3 py-1.5 text-[13px] font-medium outline-none focus:border-[#111115]"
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
                  <dd className="mt-0.5 flex flex-wrap items-center gap-2 font-medium text-[#111115] break-all">
                    <span>{activeRequest.contactInfo}</span>
                    {activeReplyAction && (
                      <a
                        href={activeReplyAction.href}
                        target={activeReplyAction.href.startsWith('https://') ? '_blank' : undefined}
                        rel={activeReplyAction.href.startsWith('https://') ? 'noopener noreferrer' : undefined}
                        className="optical-glass-button inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium text-[#111115]"
                      >
                        <span>{activeReplyAction.label}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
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
                            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#111115] hover:underline break-all"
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
                          className="optical-glass-button inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg px-3 py-1 text-[12px] font-medium text-[#111115]"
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
                  className="mt-1.5 w-full rounded-xl border border-[#111115]/[0.12] bg-white px-3.5 py-2.5 text-[13px] outline-none focus:border-[#111115]"
                />
                <button
                  type="button"
                  disabled={savingNotes}
                  onClick={handleSaveNotes}
                  className="optical-glass-button mt-2.5 min-h-[38px] rounded-xl px-4 py-1.5 text-[12px] font-medium text-[#111115] hover:text-[#52525E] disabled:opacity-60"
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
