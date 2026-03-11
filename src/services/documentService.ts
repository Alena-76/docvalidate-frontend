import api from './api'
import type {
  ApiResponse, LoginRequest, LoginResponse,
  DocumentResponse, DocumentSummary, DocumentSubmitRequest,
  ReviewDecisionRequest, DashboardStats, PageResponse
} from '../types'

// ─── Auth ──────────────────────────────────────────────────────────────────

export const authService = {
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const res = await api.post<ApiResponse<LoginResponse>>('/auth/login', data)
    return res.data.data!
  },
  register: async (data: { username: string; password: string; fullName: string; email: string }) => {
    const res = await api.post<ApiResponse<string>>('/auth/register', data)
    return res.data
  }
}

// ─── Documents ─────────────────────────────────────────────────────────────

export const documentService = {

  getQueue: async (page = 0, size = 20): Promise<PageResponse<DocumentSummary>> => {
    const res = await api.get<ApiResponse<PageResponse<DocumentSummary>>>(
      `/documents/queue?page=${page}&size=${size}`
    )
    return res.data.data!
  },

  getMyAssignments: async (page = 0, size = 20): Promise<PageResponse<DocumentSummary>> => {
    const res = await api.get<ApiResponse<PageResponse<DocumentSummary>>>(
      `/documents/my-assignments?page=${page}&size=${size}`
    )
    return res.data.data!
  },

  getById: async (id: number): Promise<DocumentResponse> => {
    const res = await api.get<ApiResponse<DocumentResponse>>(`/documents/${id}`)
    return res.data.data!
  },

  submit: async (request: DocumentSubmitRequest, file: File): Promise<DocumentResponse> => {
    const formData = new FormData()
    formData.append('request', new Blob([JSON.stringify(request)], { type: 'application/json' }))
    formData.append('file', file)
    const res = await api.post<ApiResponse<DocumentResponse>>('/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return res.data.data!
  },

  claim: async (id: number): Promise<DocumentResponse> => {
    const res = await api.post<ApiResponse<DocumentResponse>>(`/documents/${id}/claim`)
    return res.data.data!
  },

  submitDecision: async (id: number, request: ReviewDecisionRequest): Promise<DocumentResponse> => {
    const res = await api.post<ApiResponse<DocumentResponse>>(`/documents/${id}/decision`, request)
    return res.data.data!
  },

  resolveEscalation: async (id: number, request: ReviewDecisionRequest): Promise<DocumentResponse> => {
    const res = await api.post<ApiResponse<DocumentResponse>>(`/documents/${id}/resolve-escalation`, request)
    return res.data.data!
  },

  getStats: async (): Promise<DashboardStats> => {
    const res = await api.get<ApiResponse<DashboardStats>>('/documents/stats')
    return res.data.data!
  },

  downloadFile: (id: number, filename: string) => {
    const token = localStorage.getItem('token')
    const link = document.createElement('a')
    link.href = `/api/documents/${id}/file`
    // The Authorization header can't be set on anchor tag, so we use a different approach
    // In production, use a short-lived download token or cookie-based auth
    link.download = filename
    link.click()
  }
}
