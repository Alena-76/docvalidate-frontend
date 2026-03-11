import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { documentService } from '../services/documentService'
import { useAuth } from '../hooks/useAuth'
import { StatusBadge, RelativeTime, Spinner } from '../components/shared/SharedComponents'

export function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['stats'],
    queryFn: documentService.getStats,
    refetchInterval: 30000,
  })

  const { data: queuePage, isLoading: queueLoading } = useQuery({
    queryKey: ['queue', 0],
    queryFn: () => documentService.getQueue(0, 5),
  })

  const statCards = [
    { label: 'Total Documents', value: stats?.totalDocuments ?? 0, variant: '', icon: '📄' },
    { label: 'Pending Review', value: stats?.pendingSecondLevel ?? 0, variant: 'warning', icon: '⏳' },
    { label: 'Under Review', value: stats?.underReview ?? 0, variant: 'info', icon: '🔍' },
    { label: 'Approved', value: stats?.approvedToday ?? 0, variant: 'success', icon: '✅' },
    { label: 'Rejected', value: stats?.rejectedToday ?? 0, variant: 'error', icon: '❌' },
    { label: 'Escalated', value: stats?.escalated ?? 0, variant: 'warning', icon: '⚠️' },
  ]

  const hourOfDay = new Date().getHours()
  const greeting = hourOfDay < 12 ? 'Good morning' : hourOfDay < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="page-content">
      {/* Header */}
      <div style={{ marginBottom: 'var(--space-8)' }}>
        <h1 style={{ fontSize: '1.75rem' }}>{greeting}, {user?.fullName.split(' ')[0]} 👋</h1>
        <p style={{ color: 'var(--ing-grey-400)', marginTop: 'var(--space-2)' }}>
          Here's what's happening in the document review queue today.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid-3" style={{ marginBottom: 'var(--space-8)', gridTemplateColumns: 'repeat(3, 1fr)' }}>
        {statsLoading
          ? Array(6).fill(0).map((_, i) => (
            <div key={i} className="stat-card" style={{ minHeight: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Spinner />
            </div>
          ))
          : statCards.map(card => (
            <div key={card.label} className={`stat-card ${card.variant}`}>
              <div className="stat-icon">{card.icon}</div>
              <div className="stat-value">{card.value.toLocaleString()}</div>
              <div className="stat-label">{card.label}</div>
            </div>
          ))
        }
      </div>

      {/* Recent queue */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 style={{ marginBottom: 2 }}>Pending Queue</h3>
            <p style={{ color: 'var(--ing-grey-400)', fontSize: 13 }}>
              Most recent documents awaiting second-level review
            </p>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/queue')}>
            View all
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
        </div>

        {queueLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-8)' }}>
            <Spinner large />
          </div>
        ) : !queuePage?.content.length ? (
          <div style={{ padding: 'var(--space-10)', textAlign: 'center' }}>
            <p style={{ fontSize: '2rem', marginBottom: 'var(--space-3)' }}>🎉</p>
            <h4 style={{ color: 'var(--ing-success)' }}>Queue is empty!</h4>
            <p className="text-muted" style={{ fontSize: 13 }}>All documents have been reviewed.</p>
          </div>
        ) : (
          <div className="table-wrapper" style={{ borderRadius: 0, border: 'none', borderTop: '1px solid var(--ing-grey-100)' }}>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Customer</th>
                  <th>Document Type</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Assigned to</th>
                </tr>
              </thead>
              <tbody>
                {queuePage.content.map(doc => (
                  <tr key={doc.id} onClick={() => navigate(`/documents/${doc.id}`)}>
                    <td style={{ color: 'var(--ing-grey-400)', fontWeight: 600 }}>#{doc.id}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{doc.customerName}</div>
                      <div style={{ fontSize: 12, color: 'var(--ing-grey-400)' }}>{doc.customerId}</div>
                    </td>
                    <td>{doc.documentType}</td>
                    <td><StatusBadge status={doc.status} /></td>
                    <td className="text-muted"><RelativeTime iso={doc.submittedAt} /></td>
                    <td>{doc.assignedReviewerName ?? <span className="text-muted">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
