// ─── Auth ──────────────────────────────────────────────────────────────────

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  username: string
  fullName: string
  roles: string[]
}

export interface AuthUser {
  username: string
  fullName: string
  roles: string[]
  token: string
}

// ─── Enums ─────────────────────────────────────────────────────────────────

export type DocumentStatus =
  | 'SUBMITTED'
  | 'PENDING_SECOND_LEVEL'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'ESCALATED'
  | 'CANCELLED'

export type DocumentType =
  | 'NATIONAL_ID'
  | 'PASSPORT'
  | 'PAYSLIP'
  | 'BANK_STATEMENT'
  | 'PROOF_OF_ADDRESS'
  | 'TAX_RETURN'
  | 'EMPLOYMENT_CONTRACT'
  | 'BUSINESS_REGISTRATION'
  | 'OTHER'

export type ReviewDecision = 'APPROVE' | 'REJECT' | 'ESCALATE'

// ─── Documents ─────────────────────────────────────────────────────────────

export interface AuditLog {
  id: number
  previousStatus: DocumentStatus
  newStatus: DocumentStatus
  performedBy: string
  notes: string | null
  performedAt: string
}

export interface DocumentResponse {
  id: number
  customerId: string
  customerName: string
  documentType: string
  documentExpiryDate: string | null
  originalFileName: string
  fileSizeBytes: number
  status: DocumentStatus
  firstLevelNotes: string | null
  secondLevelNotes: string | null
  rejectionReason: string | null
  escalationReason: string | null
  assignedReviewerName: string | null
  submittedAt: string
  reviewStartedAt: string | null
  completedAt: string | null
  auditLogs: AuditLog[]
}

export interface DocumentSummary {
  id: number
  customerId: string
  customerName: string
  documentType: string
  status: DocumentStatus
  submittedAt: string
  assignedReviewerName: string | null
}

export interface DocumentSubmitRequest {
  customerId: string
  customerName: string
  documentType: DocumentType
  documentExpiryDate?: string
  firstLevelNotes?: string
}

export interface ReviewDecisionRequest {
  decision: ReviewDecision
  notes?: string
  rejectionReason?: string
  escalationReason?: string
}

// ─── Dashboard ─────────────────────────────────────────────────────────────

export interface DashboardStats {
  totalDocuments: number
  pendingSecondLevel: number
  underReview: number
  approvedToday: number
  rejectedToday: number
  escalated: number
}

// ─── API wrapper ────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean
  message: string | null
  data: T | null
}

export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}
