import React, { useState, useEffect } from 'react';
import {
  Search,
  Wrench,
  Truck,
  FileText,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Clock,
  MapPin,
  UserCheck,
} from 'lucide-react';
import { trackUnifiedReference, type UnifiedTrackingResult } from '../services/api';
import './UnifiedTrackerWidget.css';

interface UnifiedTrackerWidgetProps {
  initialRef?: string | null;
  title?: string;
  subtitle?: string;
}

const SERVICE_STAGES: Array<{ key: string; label: string }> = [
  { key: 'received', label: '1. Logged' },
  { key: 'parts_staged', label: '2. Parts Staged' },
  { key: 'assigned', label: '3. Engineer Assigned' },
  { key: 'in_dispatch', label: '4. En Route' },
  { key: 'on_site_servicing', label: '5. On-Site Work' },
  { key: 'testing_commissioning', label: '6. Testing' },
  { key: 'completed', label: '7. Completed' },
];

const KIND_LABELS: Record<UnifiedTrackingResult['kind'], string> = {
  service_ticket: 'Field Service Job',
  order: 'Yard Requisition Order',
  spare_parts_request: 'Spare Parts RFQ',
  inquiry: 'Get Enquiry / Technical Support',
};

export const UnifiedTrackerWidget: React.FC<UnifiedTrackerWidgetProps> = ({
  initialRef,
  title = 'Track Your Enquiry, Order, or Servicing Job',
  subtitle = 'Enter your reference number (MT-..., ORD-..., RFQ-.../TS-..., or SPR-...) to check live quotation, parts delivery, and field engineer status.',
}) => {
  const [query, setQuery] = useState(initialRef || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UnifiedTrackingResult | null>(null);

  const runLookup = async (refToLookup: string) => {
    const cleaned = refToLookup.trim();
    if (!cleaned) return;
    setLoading(true);
    setError(null);
    try {
      const data = await trackUnifiedReference(cleaned);
      setResult(data);
    } catch (err: any) {
      setResult(null);
      setError(err.message || 'Reference not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialRef && initialRef.trim()) {
      setQuery(initialRef.trim());
      runLookup(initialRef.trim());
    }
  }, [initialRef]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup(query);
  };

  const formatAmount = (val?: number) =>
    new Intl.NumberFormat('en-NG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(val) || 0);

  const ticketStageIndex = result?.service_ticket
    ? SERVICE_STAGES.findIndex((s) => s.key === result.service_ticket?.status)
    : -1;

  return (
    <div className="utw-card">
      <div className="utw-header">
        <div className="utw-header-left">
          <div className="utw-icon-badge">
            <Wrench size={20} />
          </div>
          <div>
            <h3 className="utw-title">{title}</h3>
            <p className="utw-subtitle">{subtitle}</p>
          </div>
        </div>
        <div className="utw-ref-chips">
          <span className="utw-ref-chip">MT-xxxxxx</span>
          <span className="utw-ref-chip">ORD-xxxxxx</span>
          <span className="utw-ref-chip">RFQ-xxxxxxxx</span>
          <span className="utw-ref-chip">SPR-xxxxxxxx</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="utw-form">
        <div className="utw-input-wrap">
          <Search size={17} className="utw-input-icon" />
          <input
            type="text"
            className="utw-input"
            placeholder="Paste MT-..., ORD-..., RFQ-..., TS-..., or SPR-... reference..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            required
          />
        </div>
        <button type="submit" disabled={loading} className="utw-submit-btn">
          {loading ? (
            <>
              <RefreshCw size={15} className="animate-spin" />
              <span>Checking...</span>
            </>
          ) : (
            <span>Track Reference</span>
          )}
        </button>
      </form>

      {error && (
        <div className="utw-error">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="utw-result">
          {/* Overview */}
          <div className="utw-overview">
            <div>
              <div className="utw-badges-row">
                <span className="utw-ref-badge">{result.ref}</span>
                <span className="utw-kind-badge">{KIND_LABELS[result.kind]}</span>
                {result.requires_servicing && (
                  <span className="utw-servicing-pill">
                    <Wrench size={11} />
                    <span>Includes Mandtech Servicing</span>
                  </span>
                )}
              </div>
              <h4 className="utw-company">{result.company}</h4>
              <p className="utw-summary">{result.summary}</p>
            </div>

            <div className="utw-status-box">
              <span
                className={`utw-status-pill ${
                  ['completed', 'delivered', 'quoted', 'responded'].includes(result.status)
                    ? 'is-done'
                    : ''
                }`}
              >
                {result.status_label}
              </span>
              <span style={{ fontSize: '11.5px', color: '#64748b' }}>
                Logged {new Date(result.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
            </div>
          </div>

          {/* Linked Official Quotation */}
          {result.quotation && (
            <div className="utw-quote-strip">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText size={16} />
                <span>
                  Commercial {result.quotation.doc_type === 'invoice' ? 'Invoice' : 'Quotation'}:{' '}
                  <strong>{result.quotation.invoice_number}</strong> ({result.quotation.status.toUpperCase()})
                </span>
              </div>
              <strong>
                {result.quotation.currency || 'NGN'} {formatAmount(result.quotation.total)}
              </strong>
            </div>
          )}

          {/* Service Execution & Engineer Tracking */}
          {result.service_ticket ? (
            <div className="utw-section-box">
              <div className="utw-section-head">
                <h5 className="utw-section-title">
                  <Wrench size={16} />
                  <span>On-Site Servicing &amp; Engineer Progress ({result.service_ticket.id})</span>
                </h5>
                <span className="utw-status-pill is-done">
                  {result.service_ticket.status_label}
                </span>
              </div>

              {result.service_ticket.status !== 'cancelled' && (
                <div className="utw-service-stages">
                  {SERVICE_STAGES.map((st, idx) => {
                    const isReached = ticketStageIndex > idx || result.service_ticket?.status === 'completed';
                    const isCurrent = ticketStageIndex === idx && result.service_ticket?.status !== 'completed';
                    return (
                      <div
                        key={st.key}
                        className={`utw-stage-step ${isReached ? 'is-reached' : ''} ${isCurrent ? 'is-current' : ''}`}
                      >
                        {st.label}
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="utw-meta-grid">
                <div>
                  <span className="utw-meta-label">Assigned Engineer(s)</span>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#0f172a' }}>
                    <UserCheck size={13} />
                    {result.service_ticket.assigned_engineer || 'Scheduling Lead Engineer'}
                  </strong>
                </div>
                <div>
                  <span className="utw-meta-label">Schedule / ETA</span>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#0f172a' }}>
                    <Clock size={13} />
                    {result.service_ticket.eta || 'Pending Dispatch Confirmation'}
                  </strong>
                </div>
                {result.service_ticket.site_address && (
                  <div>
                    <span className="utw-meta-label">Site Location</span>
                    <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#0f172a' }}>
                      <MapPin size={13} />
                      {result.service_ticket.site_address}
                    </strong>
                  </div>
                )}
              </div>

              <div className="utw-timeline">
                {(result.service_ticket.logs || []).length === 0 ? (
                  <p className="utw-timeline-note">Service job initialized; awaiting field updates.</p>
                ) : (
                  result.service_ticket.logs.map((log, i) => (
                    <div key={i} className="utw-timeline-row">
                      <CheckCircle2 size={15} className="utw-timeline-icon" />
                      <div className="utw-timeline-body">
                        <div className="utw-timeline-top">
                          <strong>{log.text}</strong>
                          <span className="utw-timeline-time">{log.time}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : result.requires_servicing ? (
            <div className="utw-awaiting-service">
              <Wrench size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Mandtech On-Site Servicing Requested</strong>
                <div style={{ marginTop: '2px' }}>
                  Your request includes engineer servicing/installation. Once your quotation or dispatch order is confirmed, an <strong>MT-xxxxxx</strong> field service job and assigned engineer ETA will appear right here.
                </div>
              </div>
            </div>
          ) : null}

          {/* Yard Order Logistics Timeline */}
          {result.order && (
            <div className="utw-section-box">
              <div className="utw-section-head">
                <h5 className="utw-section-title">
                  <Truck size={16} />
                  <span>Parts Delivery &amp; Yard Logistics ({result.order.id})</span>
                </h5>
                <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 600 }}>
                  {result.order.fulfillment_hub}
                </span>
              </div>

              <div className="utw-timeline">
                {result.order.tracking_history && result.order.tracking_history.length > 0 ? (
                  result.order.tracking_history.map((step, idx) => (
                    <div key={idx} className="utw-timeline-row">
                      <CheckCircle2 size={15} className="utw-timeline-icon" />
                      <div className="utw-timeline-body">
                        <div className="utw-timeline-top">
                          <strong>{step.label}</strong>
                          <span className="utw-timeline-time">
                            {new Date(step.time).toLocaleString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        {step.note && <p className="utw-timeline-note">{step.note}</p>}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="utw-timeline-note">Order logged at {result.order.fulfillment_hub}.</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
