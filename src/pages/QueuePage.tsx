import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { documentService } from '../services/documentService'
import { StatusBadge, RelativeTime, Spinner, Pagination, EmptyState } from '../components/shared/SharedComponents'
import { FileText } from 'lucide-react'

export function QueuePage() {
  const [page, setPage] = useState(0)
  const navigate = useNavigate()

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['queue', page],
    queryFn: () => documentService.getQueue(page, 20),
    refetchInterval: 15000,
  })

  return (
    <div className="page-content">
      <div className="flex items-center justify-between mb-6" style={{ marginBottom: 'var(--space-6)' }}>
        <div>
          <h1>Document Queue</h1>
          <p style={{ color: 'var(--ing-grey-400)', marginTop: 'var(--space-1)', fontSize: 14 }}>
            {data ? `${data.totalElements} document${data.totalElements !== 1 ? 's' : ''} pending second-level review` : 'Loading…'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => refetch()}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
            </svg>
            Refresh
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/submit')}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Submit Document
          </button>
        </div>
      </div>

      <div className="card">
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-12)' }}>
            <Spinner large />
          </div>
        ) : isError ? (
          <div style={{ padding: 'var(--space-8)', textAlign: 'center', color: 'var(--ing-error)' }}>
            Failed to load queue. <button onClick={() => refetch()} style={{ color: 'var(--ing-orange)', border: 'none', background: 'none', cursor: 'pointer', textDecoration: 'underline' }}>Retry</button>
          </div>
        ) : !data?.content.length ? (
          <EmptyState
            icon={<FileText size={28} />}
            title="Queue is empty"
            description="All documents have been reviewed. Great work!"
          />
        ) : (
          <>
            <div className="table-wrapper" style={{ borderRadius: 0, border: 'none' }}>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Customer</th>
                    <th>Document Type</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th>Assigned Reviewer</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {data.content.map(doc => (
                    <tr key={doc.id} onClick={() => navigate(`/documents/${doc.id}`)}>
                      <td>
                        <span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--ing-grey-400)', fontWeight: 600 }}>
                          #{String(doc.id).padStart(4, '0')}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{doc.customerName}</div>
                        <div style={{ fontSize: 12, color: 'var(--ing-grey-400)' }}>{doc.customerId}</div>
                      </td>
                      <td style={{ fontSize: 13 }}>{doc.documentType}</td>
                      <td><StatusBadge status={doc.status} /></td>
                      <td style={{ fontSize: 13, color: 'var(--ing-grey-600)' }}>
                        <RelativeTime iso={doc.submittedAt} />
                      </td>
                      <td style={{ fontSize: 13 }}>
                        {doc.assignedReviewerName
                          ? <span style={{ color: 'var(--ing-info)', fontWeight: 600 }}>{doc.assignedReviewerName}</span>
                          : <span style={{ color: 'var(--ing-grey-400)' }}>Unassigned</span>
                        }
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => navigate(`/documents/${doc.id}`)}
                        >
                          Review →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ padding: 'var(--space-4) var(--space-6)', borderTop: '1px solid var(--ing-grey-100)', display: 'flex', justifyContent: 'center' }}>
              <Pagination page={page} totalPages={data.totalPages} onChange={setPage} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
