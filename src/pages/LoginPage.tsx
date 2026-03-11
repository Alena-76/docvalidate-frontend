import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { authService } from '../services/documentService'

export function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await authService.login({ username, password })
      login({ ...data })
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Invalid username or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: 'var(--ing-grey-50)',
    }}>
      {/* Left panel — ING orange brand */}
      <div style={{
        width: '45%',
        background: 'var(--ing-navy)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '64px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Decorative circles */}
        <div style={{
          position: 'absolute', top: -80, right: -80,
          width: 300, height: 300,
          border: '60px solid rgba(255,98,0,0.15)',
          borderRadius: '50%',
        }} />
        <div style={{
          position: 'absolute', bottom: -60, left: -60,
          width: 240, height: 240,
          border: '40px solid rgba(255,98,0,0.10)',
          borderRadius: '50%',
        }} />

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-12)', position: 'relative' }}>
          <div style={{
            width: 52, height: 52,
            background: 'var(--ing-orange)',
            borderRadius: 'var(--radius-lg)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: 'var(--shadow-orange)',
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
          <div>
            <div style={{ color: 'white', fontWeight: 700, fontSize: 20 }}>ING Belgium</div>
            <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 12 }}>Document Validation</div>
          </div>
        </div>

        <h1 style={{ color: 'white', fontSize: '2.25rem', lineHeight: 1.2, marginBottom: 'var(--space-5)', position: 'relative' }}>
          Second-Level<br />
          <span style={{ color: 'var(--ing-orange)' }}>Document Review</span><br />
          Platform
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 15, lineHeight: 1.7, maxWidth: 360, position: 'relative' }}>
          Secure, auditable document validation workflow for ING Belgium compliance teams.
        </p>

        {/* Features */}
        <div style={{ marginTop: 'var(--space-10)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', position: 'relative' }}>
          {[
            'Full audit trail on every decision',
            'Role-based access: Reviewer & Supervisor',
            'Real-time escalation workflow',
          ].map(f => (
            <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'var(--ing-orange)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>{f}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel — login form */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '64px',
      }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          <h2 style={{ marginBottom: 'var(--space-2)' }}>Welcome back</h2>
          <p style={{ color: 'var(--ing-grey-400)', marginBottom: 'var(--space-8)', fontSize: 14 }}>
            Sign in to your DocValidate account
          </p>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: 'var(--space-5)' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
            <div className="form-group">
              <label className="form-label">Username <span className="required">*</span></label>
              <input
                className="form-control"
                type="text"
                placeholder="e.g. reviewer1"
                value={username}
                onChange={e => setUsername(e.target.value)}
                autoFocus
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password <span className="required">*</span></label>
              <input
                className="form-control"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}
              style={{ marginTop: 'var(--space-2)' }}
            >
              {loading ? <><div className="spinner" style={{ borderTopColor: 'white' }} /> Signing in…</> : 'Sign in'}
            </button>
          </form>

          {/* Dev hint */}
          <div style={{
            marginTop: 'var(--space-8)',
            padding: 'var(--space-4)',
            background: 'var(--ing-grey-50)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--ing-grey-100)',
          }}>
            <p style={{ fontSize: 12, color: 'var(--ing-grey-600)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>
              Dev credentials:
            </p>
            {[
              { u: 'reviewer1', p: 'Review123!', role: 'Reviewer' },
              { u: 'supervisor', p: 'Super123!', role: 'Supervisor' },
              { u: 'admin', p: 'Admin123!', role: 'Admin' },
            ].map(c => (
              <div key={c.u} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--ing-grey-600)', padding: '2px 0' }}>
                <span><b>{c.u}</b> / {c.p}</span>
                <span style={{ color: 'var(--ing-orange)' }}>{c.role}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
