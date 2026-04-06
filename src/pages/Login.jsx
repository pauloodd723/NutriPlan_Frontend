import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(form.username, form.password)
      console.log('✅ Login exitoso:', user)
      
      // Esperar un momento antes de navegar
      setTimeout(() => {
        if (user.rol === 'admin') navigate('/admin', { replace: true })
        else if (user.rol === 'directivo') navigate('/directivo', { replace: true })
        else navigate('/doctor', { replace: true })
      }, 300)

    } catch (err) {
      console.error('❌ Error login:', err)
      setError(err.response?.data?.detail || 'Error al iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg)',
      padding: '24px'
    }}>
      <div style={{
        position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none'
      }}>
        <div style={{
          position: 'absolute', top: '-20%', left: '-10%',
          width: '600px', height: '600px',
          background: 'radial-gradient(circle, rgba(34,197,94,0.06) 0%, transparent 70%)',
          borderRadius: '50%'
        }}/>
        <div style={{
          position: 'absolute', bottom: '-20%', right: '-10%',
          width: '500px', height: '500px',
          background: 'radial-gradient(circle, rgba(59,130,246,0.05) 0%, transparent 70%)',
          borderRadius: '50%'
        }}/>
      </div>

      <div style={{ width: '100%', maxWidth: '420px', position: 'relative' }}>
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🌿</div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>
            Nutri<span style={{ color: 'var(--accent)' }}>Plan</span>
          </h1>
          <p style={{ color: 'var(--text2)', fontSize: '0.875rem', marginTop: '6px' }}>
            Sistema de nutrición para prediabetes
          </p>
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '24px' }}>
            Iniciar sesión
          </h2>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Usuario</label>
              <input
                id="username"
                name="username"
                className="form-input"
                type="text"
                placeholder="nombre de usuario"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                required
                autoFocus
              />
            </div>
            <div className="form-group">
              <label className="form-label">Contraseña</label>
              <input
                id="password"
                name="password"
                className="form-input"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: '8px' }}
              disabled={loading}
            >
              {loading ? 'Ingresando...' : 'Ingresar →'}
            </button>
          </form>

          <div style={{
            display: 'flex', alignItems: 'center', gap: '12px',
            margin: '20px 0', color: 'var(--text3)', fontSize: '0.8rem'
          }}>
            <div style={{ flex: 1, height: '1px', background: 'var(--border)' }}/>
            o
            <div style={{ flex: 1, height: '1px', background: 'var(--border)' }}/>
          </div>

          <Link to="/registro-token" style={{ textDecoration: 'none' }}>
            <button
              className="btn btn-secondary"
              style={{ width: '100%', justifyContent: 'center', padding: '11px' }}
            >
              🔑 Ingresar token de acceso
            </button>
          </Link>
        </div>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.75rem', color: 'var(--text3)' }}>
          NutriPlan · Sistema clínico · v1.0
        </p>
      </div>
    </div>
  )
}