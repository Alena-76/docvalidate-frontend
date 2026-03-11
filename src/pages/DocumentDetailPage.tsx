import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { documentService } from '../services/documentService'
import { useAuth } from '../hooks/useAuth'
import {
  StatusBadge, RelativeTime, FormattedDate, FileSize,
  Spinner, ErrorAlert
} from '../components/shared/SharedComponents'
import type { ReviewDecisionRequest, ReviewDecision } from '../types'

export function DocumentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const docId = Number(id)
  const navigate = useNavigate()
  const { hasRole } = useAuth()
  const queryClient = useQueryClient()
  const isSupervisor = hasRole('ROLE_SUPERVISOR') || hasRole('ROLE_ADMIN')

  const [showDecisionModal, setShowDecisionModal] = useState(false)
  const [decisionType, setDecisionType] = useState<ReviewDecision | null>(null)
  const [notes, setNotes] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')
  const [escalationReason, setEscalationReason] = useState('')

  const { data: doc, isLoading, error } = useQuery({
    queryKey: ['document', docId],
    queryFn: () => documentService.getById(docId),
  })

  const claimMutation = useMutation({
    mutationFn: () => documentService.claim(docId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['document', docId] }),
  })

  const decisionMutation = useMutation({
    mutationFn: (req: ReviewDecisionRequest) =>
      doc?.status === 'ESCALATED' && isSupervisor
        ? documentService.resolveEscalation(docId, req)
        : documentService.submitDecision(docId, req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document', docId] })
      queryClient.invalidateQueries({ queryKey: ['queue'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
      setShowDecisionModal(false)
    },
  })

  const openDecision = (type: ReviewDecision) => {
    setDecisionType(type)
    setNotes(''); setRejectionReason(''); setEscalationReason('')
    setShowDecisionModal(true)
  }

  const submitDecision = () => {
    if (!decisionType) return
    decisionMutation.mutate({
      decision: decisionType,
      notes: notes || undefined,
      rejectionReason: rejectionReason || undefined,
      escalationReason: escalationReason || undefined,
    })
  }

  if (isLoading) return <div className="page-content" style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><Spinner large /></div>
  if (error || !doc) return <div className="page-content"><ErrorAlert message="Document not found" /></div>

  const canClaim = doc.status === 'PENDING_SECOND_LEVEL'
  const canDecide = doc.status === 'UNDER_REVIEW'
  const canResolve = doc.status === 'ESCALATED' && isSupervisor

  return (
    <div className="page-content">
      {/* Back + header */}
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 'var(--space-4)' }}>
          ← Back
        </button>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-4)' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
              <h1 style={{ fontSize: '1.5rem' }}>Document #{String(doc.id).padStart(4, '0')}</h1>
              <StatusBadge status={doc.status} />
            </div>
            <p style={{ color: 'var(--ing-grey-400)', fontSize: 14 }}>
              Submitted <RelativeTime iso={doc.submittedAt} /> · {doc.documentType}
            </p>
          </div>
          {/* Action buttons */}
          <div style={{ display: 'flex', gap: 'var(--space-3)', flexShrink: 0 }}>
            {canClaim && (
              <button
                className="btn btn-primary"
                onClick={() => claimMutation.mutate()}
                disabled={claimMutation.isPending}
              >
                {claimMutation.isPending ? <Spinner /> : null}
                Claim for Review
              </button>
            )}
            {(canDecide || canResolve) && (
              <>
                <button className="btn btn-secondary btn-danger" style={{ background: 'var(--ing-error-bg)', color: 'var(--ing-error)', borderColor: 'var(--ing-error)' }} onClick={() => openDecision('REJECT')}>
                  ✕ Reject
                </button>
                {canDecide && !isSupervisor && (
                  <button className="btn btn-ghost" onClick={() => openDecision('ESCALATE')}>
                    ⚠ Escalate
                  </button>
                )}
                <button className="btn btn-primary" onClick={() => openDecision('APPROVE')}>
                  ✓ Approve
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 'var(--space-6)', alignItems: 'start' }}>
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>

          {/* Customer info */}
          <div className="card">
            <div className="card-header"><h4>Customer Information</h4></div>
            <div className="card-body">
              <div className="grid-2">
                {[
                  { label: 'Customer Name', value: doc.customerName },
                  { label: 'Customer ID', value: doc.customerId },
                  { label: 'Document Type', value: doc.documentType },
                  { label: 'Expiry Date', value: doc.documentExpiryDate ? <FormattedDate iso={doc.documentExpiryDate} /> : '—' },
                  { label: 'Assigned Reviewer', value: doc.assignedReviewerName ?? '—' },
                ].map(field => (
                  <div key={field.label}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ing-grey-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{field.label}</div>
                    <div style={{ fontWeight: 600 }}>{field.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Document file */}
          <div className="card">
            <div className="card-header"><h4>Document File</h4></div>
            <div className="card-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', padding: 'var(--space-4)', background: 'var(--ing-grey-50)', borderRadius: 'var(--radius-md)', border: '1px solid var(--ing-grey-100)' }}>
                <div style={{ width: 48, height: 48, background: 'var(--ing-orange-pale)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ing-orange)', flexShrink: 0 }}>
                  📄
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{doc.originalFileName}</div>
                  <div style={{ fontSize: 12, color: 'var(--ing-grey-400)' }}><FileSize bytes={doc.fileSizeBytes} /></div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => documentService.downloadFile(doc.id, doc.originalFileName)}>
                  ↓ Download
                </button>
              </div>
            </div>
          </div>

          {/* Notes */}
          {(doc.firstLevelNotes || doc.secondLevelNotes || doc.rejectionReason || doc.escalationReason) && (
            <div className="card">
              <div className="card-header"><h4>Review Notes</h4></div>
              <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                {doc.firstLevelNotes && <NoteBlock label="First Level" content={doc.firstLevelNotes} color="var(--ing-info)" />}
                {doc.secondLevelNotes && <NoteBlock label="Second Level" content={doc.secondLevelNotes} color="var(--ing-orange)" />}
                {doc.rejectionReason && <NoteBlock label="Rejection Reason" content={doc.rejectionReason} color="var(--ing-error)" />}
                {doc.escalationReason && <NoteBlock label="Escalation Reason" content={doc.escalationReason} color="var(--ing-warning)" />}
              </div>
            </div>
          )}
        </div>

        {/* Right column — audit trail */}
        <div className="card" style={{ position: 'sticky', top: 'var(--space-6)' }}>
          <div className="card-header"><h4>Audit Trail</h4></div>
          <div className="card-body" style={{ padding: 'var(--space-4)' }}>
            {doc.auditLogs.length === 0 ? (
              <p style={{ color: 'var(--ing-grey-400)', fontSize: 13, textAlign: 'center', padding: 'var(--space-6) 0' }}>No actions recorded yet</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {doc.auditLogs.map((log, i) => (
                  <div key={log.id} style={{ display: 'flex', gap: 'var(--space-3)', paddingBottom: i < doc.auditLogs.length - 1 ? 'var(--space-4)' : 0 }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--ing-orange)', marginTop: 3 }} />
                      {i < doc.auditLogs.length - 1 && <div style={{ width: 2, flex: 1, background: 'var(--ing-grey-100)', marginTop: 4 }} />}
                    </div>
                    <div style={{ flex: 1, paddingBottom: 'var(--space-3)' }}>
                      <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center', marginBottom: 2 }}>
                        <StatusBadge status={log.newStatus} />
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--ing-grey-600)', marginBottom: 2 }}>
                        by <b>{log.performedBy}</b>
                      </div>
                      {log.notes && <div style={{ fontSize: 12, color: 'var(--ing-grey-400)', fontStyle: 'italic' }}>{log.notes}</div>}
                      <div style={{ fontSize: 11, color: 'var(--ing-grey-400)', marginTop: 2 }}>
                        <RelativeTime iso={log.performedAt} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Decision modal */}
      {showDecisionModal && decisionType && (
        <div className="modal-backdrop" onClick={() => setShowDecisionModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                {decisionType === 'APPROVE' && '✓ Approve Document'}
                {decisionType === 'REJECT' && '✕ Reject Document'}
                {decisionType === 'ESCALATE' && '⚠ Escalate Document'}
              </h3>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setShowDecisionModal(false)}>✕</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {decisionMutation.isError && <ErrorAlert message="Failed to submit decision. Please try again." />}
              <div className="form-group">
                <label className="form-label">Notes (optional)</label>
                <textarea className="form-control" placeholder="Add review notes…" value={notes} onChange={e => setNotes(e.target.value)} />
              </div>
              {decisionType === 'REJECT' && (
                <div className="form-group">
                  <label className="form-label">Rejection Reason <span className="required">*</span></label>
                  <textarea className="form-control" placeholder="Explain why this document is rejected…" value={rejectionReason} onChange={e => setRejectionReason(e.target.value)} required />
                </div>
              )}
              {decisionType === 'ESCALATE' && (
                <div className="form-group">
                  <label className="form-label">Escalation Reason <span className="required">*</span></label>
                  <textarea className="form-control" placeholder="Why does this need supervisor review?" value={escalationReason} onChange={e => setEscalationReason(e.target.value)} required />
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowDecisionModal(false)}>Cancel</button>
              <button
                className={`btn ${decisionType === 'APPROVE' ? 'btn-primary' : decisionType === 'REJECT' ? 'btn-danger' : 'btn-ghost'}`}
                onClick={submitDecision}
                disabled={decisionMutation.isPending || (decisionType === 'REJECT' && !rejectionReason) || (decisionType === 'ESCALATE' && !escalationReason)}
              >
                {decisionMutation.isPending ? <Spinner /> : null}
                Confirm {decisionType.charAt(0) + decisionType.slice(1).toLowerCase()}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function NoteBlock({ label, content, color }: { label: string; content: string; color: string }) {
  return (
    <div style={{ padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--radius-md)', borderLeft: `3px solid ${color}`, background: 'var(--ing-grey-50)' }}>
      <div style={{ fontSize: 11, fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 14 }}>{content}</div>
    </div>
  )
}
