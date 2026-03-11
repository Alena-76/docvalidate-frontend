import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { documentService } from '../services/documentService'
import { StatusBadge, RelativeTime, Spinner, Pagination, EmptyState } from '../components/shared/SharedComponents'
import { FileText } from 'lucide-react'

export function MyAssignmentsPage() {
  const [page, setPage] = useState(0)
  const navigate = useNavigate()

  const { data, isLoading } = useQuery({
    queryKey: ['my-assignments', page],
    queryFn: () => documentService.getMyAssignments(page, 20),
    refetchInterval: 20000,
  })

  return (
    <div className="page-content">
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <h1>My Assignments</h1>
        <p style={{ color: 'var(--ing-grey-400)', marginTop: 'var(--space-1)', fontSize: 14 }}>
          Documents you have claimed and are currently reviewing
        </p>
      </div>

      <div className="card">
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-12)' }}>
            <Spinner large />
          </div>
        ) : !data?.content.length ? (
          <EmptyState
            icon={<FileText size={28} />}
            title="No active assignments"
            description="Go to the Document Queue to claim documents for review."
            action={<button className="btn btn-primary" onClick={() => navigate('/queue')}>Go to Queue</button>}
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
                    <th>Claimed</th>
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
                        <div style={{ fontWeight: 600 }}>{doc.customerName}</div>
                        <div style={{ fontSize: 12, color: 'var(--ing-grey-400)' }}>{doc.customerId}</div>
                      </td>
                      <td style={{ fontSize: 13 }}>{doc.documentType}</td>
                      <td><StatusBadge status={doc.status} /></td>
                      <td style={{ fontSize: 13, color: 'var(--ing-grey-600)' }}>
                        <RelativeTime iso={doc.submittedAt} />
                      </td>
                      <td onClick={e => e.stopPropagation()}>
                        <button className="btn btn-primary btn-sm" onClick={() => navigate(`/documents/${doc.id}`)}>
                          Review →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ padding: 'var(--space-4)', display: 'flex', justifyContent: 'center', borderTop: '1px solid var(--ing-grey-100)' }}>
              <Pagination page={page} totalPages={data.totalPages} onChange={setPage} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
