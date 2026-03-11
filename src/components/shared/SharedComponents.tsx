import type { DocumentStatus } from '../../types'
import { format, formatDistanceToNow } from 'date-fns'

// ─── Status Badge ──────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<DocumentStatus, { label: string; className: string }> = {
  SUBMITTED:            { label: 'Submitted',        className: 'badge badge-submitted' },
  PENDING_SECOND_LEVEL: { label: 'Pending Review',   className: 'badge badge-pending' },
  UNDER_REVIEW:         { label: 'Under Review',     className: 'badge badge-under-review' },
  APPROVED:             { label: 'Approved',         className: 'badge badge-approved' },
  REJECTED:             { label: 'Rejected',         className: 'badge badge-rejected' },
  ESCALATED:            { label: 'Escalated',        className: 'badge badge-escalated' },
  CANCELLED:            { label: 'Cancelled',        className: 'badge badge-cancelled' },
}

export function StatusBadge({ status }: { status: DocumentStatus }) {
  const config = STATUS_CONFIG[status] ?? { label: status, className: 'badge badge-submitted' }
  return <span className={config.className}>{config.label}</span>
}

// ─── Date display ──────────────────────────────────────────────────────────

export function RelativeTime({ iso }: { iso: string }) {
  const date = new Date(iso)
  return (
    <span title={format(date, 'dd/MM/yyyy HH:mm')}>
      {formatDistanceToNow(date, { addSuffix: true })}
    </span>
  )
}

export function FormattedDate({ iso, showTime = false }: { iso: string; showTime?: boolean }) {
  const date = new Date(iso)
  return <span>{format(date, showTime ? 'dd/MM/yyyy HH:mm' : 'dd/MM/yyyy')}</span>
}

// ─── File size ─────────────────────────────────────────────────────────────

export function FileSize({ bytes }: { bytes: number }) {
  const kb = bytes / 1024
  if (kb < 1024) return <span>{kb.toFixed(1)} KB</span>
  return <span>{(kb / 1024).toFixed(1)} MB</span>
}

// ─── Loading ───────────────────────────────────────────────────────────────

export function Spinner({ large = false }: { large?: boolean }) {
  return <div className={large ? 'spinner spinner-lg' : 'spinner'} />
}

export function LoadingScreen() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '100vh', gap: 'var(--space-4)', flexDirection: 'column'
    }}>
      <div className="spinner spinner-lg" />
      <p className="text-muted">Loading…</p>
    </div>
  )
}

// ─── Empty state ───────────────────────────────────────────────────────────

export function EmptyState({ icon, title, description, action }: {
  icon: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  )
}

// ─── Error alert ───────────────────────────────────────────────────────────

export function ErrorAlert({ message }: { message: string }) {
  return (
    <div className="alert alert-error">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      <span>{message}</span>
    </div>
  )
}

// ─── Pagination ────────────────────────────────────────────────────────────

export function Pagination({ page, totalPages, onChange }: {
  page: number
  totalPages: number
  onChange: (page: number) => void
}) {
  if (totalPages <= 1) return null
  return (
    <div className="pagination" style={{ marginTop: 'var(--space-6)' }}>
      <button className="page-btn" disabled={page === 0} onClick={() => onChange(page - 1)}>
        ‹
      </button>
      {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => (
        <button
          key={i}
          className={`page-btn${i === page ? ' active' : ''}`}
          onClick={() => onChange(i)}
        >
          {i + 1}
        </button>
      ))}
      <button className="page-btn" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>
        ›
      </button>
    </div>
  )
}
