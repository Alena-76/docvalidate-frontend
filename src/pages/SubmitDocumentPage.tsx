import { useState, useRef } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { documentService } from '../services/documentService'
import { ErrorAlert } from '../components/shared/SharedComponents'
import type { DocumentType } from '../types'

const DOCUMENT_TYPES: { value: DocumentType; label: string }[] = [
  { value: 'NATIONAL_ID', label: 'National ID Card' },
  { value: 'PASSPORT', label: 'Passport' },
  { value: 'PAYSLIP', label: 'Payslip' },
  { value: 'BANK_STATEMENT', label: 'Bank Statement' },
  { value: 'PROOF_OF_ADDRESS', label: 'Proof of Address' },
  { value: 'TAX_RETURN', label: 'Tax Return' },
  { value: 'EMPLOYMENT_CONTRACT', label: 'Employment Contract' },
  { value: 'BUSINESS_REGISTRATION', label: 'Business Registration' },
  { value: 'OTHER', label: 'Other' },
]

export function SubmitDocumentPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({
    customerId: '',
    customerName: '',
    documentType: '' as DocumentType | '',
    documentExpiryDate: '',
    firstLevelNotes: '',
  })
  const [file, setFile] = useState<File | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const mutation = useMutation({
    mutationFn: () => documentService.submit(
      {
        customerId: form.customerId,
        customerName: form.customerName,
        documentType: form.documentType as DocumentType,
        documentExpiryDate: form.documentExpiryDate || undefined,
        firstLevelNotes: form.firstLevelNotes || undefined,
      },
      file!
    ),
    onSuccess: (doc) => {
      queryClient.invalidateQueries({ queryKey: ['queue'] })
      queryClient.invalidateQueries({ queryKey: ['stats'] })
      navigate(`/documents/${doc.id}`)
    },
  })

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.customerId.trim()) e.customerId = 'Customer ID is required'
    if (!form.customerName.trim()) e.customerName = 'Customer name is required'
    if (!form.documentType) e.documentType = 'Document type is required'
    if (!file) e.file = 'Please upload a document file'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validate()) mutation.mutate()
  }

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped) { setFile(dropped); setErrors(prev => ({ ...prev, file: '' })) }
  }

  const formatBytes = (b: number) => b < 1024 * 1024 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`

  return (
    <div className="page-content">
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 'var(--space-4)' }}>← Back</button>
        <h1>Submit Document</h1>
        <p style={{ color: 'var(--ing-grey-400)', marginTop: 'var(--space-1)', fontSize: 14 }}>
          Add a new customer document to the second-level review queue
        </p>
      </div>

      <div style={{ maxWidth: 720 }}>
        {mutation.isError && <ErrorAlert message="Failed to submit document. Please check your inputs and try again." />}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>

          {/* Customer info card */}
          <div className="card">
            <div className="card-header"><h4>Customer Information</h4></div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Customer ID <span className="required">*</span></label>
                  <input
                    className={`form-control${errors.customerId ? ' error' : ''}`}
                    placeholder="e.g. CUST001234"
                    value={form.customerId}
                    onChange={e => setForm(p => ({ ...p, customerId: e.target.value }))}
                  />
                  {errors.customerId && <span className="form-error">{errors.customerId}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Customer Name <span className="required">*</span></label>
                  <input
                    className={`form-control${errors.customerName ? ' error' : ''}`}
                    placeholder="e.g. Marie Dupont"
                    value={form.customerName}
                    onChange={e => setForm(p => ({ ...p, customerName: e.target.value }))}
                  />
                  {errors.customerName && <span className="form-error">{errors.customerName}</span>}
                </div>
              </div>
            </div>
          </div>

          {/* Document info card */}
          <div className="card">
            <div className="card-header"><h4>Document Details</h4></div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Document Type <span className="required">*</span></label>
                  <select
                    className={`form-control${errors.documentType ? ' error' : ''}`}
                    value={form.documentType}
                    onChange={e => setForm(p => ({ ...p, documentType: e.target.value as DocumentType }))}
                  >
                    <option value="">— Select type —</option>
                    {DOCUMENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                  {errors.documentType && <span className="form-error">{errors.documentType}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Expiry Date <span style={{ color: 'var(--ing-grey-400)', fontWeight: 400 }}>(optional)</span></label>
                  <input
                    className="form-control"
                    type="date"
                    value={form.documentExpiryDate}
                    onChange={e => setForm(p => ({ ...p, documentExpiryDate: e.target.value }))}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">First Level Notes <span style={{ color: 'var(--ing-grey-400)', fontWeight: 400 }}>(optional)</span></label>
                <textarea
                  className="form-control"
                  placeholder="Any notes from the first-level review…"
                  value={form.firstLevelNotes}
                  onChange={e => setForm(p => ({ ...p, firstLevelNotes: e.target.value }))}
                  rows={3}
                />
              </div>
            </div>
          </div>

          {/* Upload card */}
          <div className="card">
            <div className="card-header"><h4>Document File</h4></div>
            <div className="card-body">
              <div
                className={`upload-zone${dragOver ? ' drag-over' : ''}`}
                onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleFileDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={e => {
                    const f = e.target.files?.[0]
                    if (f) { setFile(f); setErrors(p => ({ ...p, file: '' })) }
                  }}
                />
                {file ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', justifyContent: 'center' }}>
                    <div style={{ width: 44, height: 44, background: 'var(--ing-orange-pale)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>📄</div>
                    <div style={{ textAlign: 'left' }}>
                      <div style={{ fontWeight: 600 }}>{file.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--ing-grey-400)' }}>{formatBytes(file.size)}</div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={e => { e.stopPropagation(); setFile(null) }}
                      style={{ marginLeft: 'var(--space-2)' }}
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="upload-zone-icon" style={{ fontSize: 32 }}>☁️</div>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>Drop file here or click to upload</div>
                    <div style={{ fontSize: 13, color: 'var(--ing-grey-400)' }}>PDF, JPG, or PNG — max 10 MB</div>
                  </>
                )}
              </div>
              {errors.file && <span className="form-error" style={{ marginTop: 'var(--space-2)' }}>{errors.file}</span>}
            </div>
          </div>

          {/* Submit */}
          <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-lg" disabled={mutation.isPending}>
              {mutation.isPending
                ? <><div className="spinner" style={{ borderTopColor: 'white' }} /> Submitting…</>
                : <>Submit for Review →</>
              }
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
